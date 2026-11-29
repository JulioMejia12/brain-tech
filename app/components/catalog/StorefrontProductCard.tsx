'use client'

import Link from 'next/link'
import type { Product } from '../../lib/products'
import { getWhatsAppDigits } from '../../lib/productWhatsApp'
import type { StorefrontContactConfig } from '../../lib/storefrontConfig'
import type { StoreTheme } from '../../lib/storeTheme'
import Card from '../ui/Card'
import ProductWhatsAppButton from './ProductWhatsAppButton'
import ProductWhatsAppShareButton from './ProductWhatsAppShareButton'

export type StorefrontProductCardProps = {
    product: Product
    store: StorefrontContactConfig
    theme: StoreTheme
}

function hasPromotion(product: Product) {
    return Boolean(product.promotionPrice?.trim())
}

function formatPieces(pieces: number) {
    return `${pieces} ${pieces === 1 ? 'pza' : 'pzas'}`
}

export default function StorefrontProductCard({ product, store, theme }: StorefrontProductCardProps) {
    const { name: storeName, phone, storeBasePath } = store
    const whatsappDigits = getWhatsAppDigits(phone)
    const productHref = `${storeBasePath.replace(/\/$/, '')}/product/${product.id}`

    return (
        <Card
            as="article"
            interactive
            className="h-full"
            backgroundColor={theme.cardBg}
            style={{ color: theme.text, borderColor: theme.border }}
        >
            <Link href={productHref} aria-label={`Ver ${product.name.trim()}`} className="block w-full bg-gray-50">
                <img
                    src={product.image}
                    alt={product.name.trim()}
                    className="h-auto w-full object-contain object-center"
                    loading="lazy"
                />
            </Link>
            <Card.Header>
                <Card.Title className="min-w-0 flex-1 line-clamp-2" style={{ color: theme.text }}>
                    <Link href={productHref} className="hover:underline">
                        {product.name.trim()}
                    </Link>
                </Card.Title>
                {product.pieces != null ? (
                    <Card.Badge
                        tone={product.pieces > 0 ? 'success' : 'danger'}
                        className="shrink-0 font-bold"
                        style={{
                            backgroundColor: product.pieces > 0 ? theme.chip : '#FEE2E2',
                            color: product.pieces > 0 ? theme.brandStrong : '#9F1239',
                        }}
                    >
                        {product.pieces > 0 ? formatPieces(product.pieces) : 'Agotado'}
                    </Card.Badge>
                ) : null}
            </Card.Header>
            <Card.Body>
                {product.description ? (
                    <Card.Description className="line-clamp-3" style={{ color: theme.mutedText }}>
                        {product.description.trim()}
                    </Card.Description>
                ) : null}
                {product.details && product.details.length > 0 ? (
                    <div className="mt-1">
                        <ul className="mt-1 space-y-1 text-xs leading-5" style={{ color: theme.mutedText }}>
                            {product.details.slice(0, 4).map((detail, index) => (
                                <li key={`${detail.label}-${detail.value}-${index}`}>
                                    <span className="font-semibold" style={{ color: theme.text }}>
                                        {detail.label}:
                                    </span>{' '}
                                    {detail.value}
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : null}
            </Card.Body>
            <Card.Footer style={{ borderColor: theme.border }}>
                {hasPromotion(product) ? (
                    <div className="flex flex-col">
                        <span className="text-xs line-through" style={{ color: theme.mutedText }}>
                            {product.price}
                        </span>
                        <span className="text-lg font-bold" style={{ color: theme.text }}>
                            {product.promotionPrice}
                        </span>
                    </div>
                ) : (
                    <span className="text-lg font-bold" style={{ color: theme.text }}>
                        {product.price}
                    </span>
                )}
                <Card.Actions>
                    <ProductWhatsAppShareButton
                        product={product}
                        label="Compartir"
                        storeBasePath={storeBasePath}
                        productPath="detail"
                        storeName={storeName}
                        className="inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
                        style={{ color: theme.brand, borderColor: theme.brand, backgroundColor: theme.cardBg }}
                    />
                    {whatsappDigits ? (
                        <ProductWhatsAppButton
                            product={product}
                            whatsappNumber={whatsappDigits}
                            storeBasePath={storeBasePath}
                            productPath="detail"
                            label="Pedir"
                            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
                            style={{ backgroundColor: theme.brand, color: theme.onBrand }}
                        />
                    ) : null}
                </Card.Actions>
            </Card.Footer>
        </Card>
    )
}
