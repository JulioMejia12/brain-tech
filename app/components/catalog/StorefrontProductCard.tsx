'use client'

import Link from 'next/link'
import { FiTrash2 } from 'react-icons/fi'
import type { Product } from '../../lib/products'
import { getWhatsAppDigits } from '../../lib/productWhatsApp'
import type { StorefrontConfig } from '../../lib/storefrontConfig'
import type { StoreTheme } from '../../lib/storeTheme'
import ButtonSpinner from '../ui/ButtonSpinner'
import Card from '../ui/Card'
import ProductWhatsAppButton from './ProductWhatsAppButton'
import ProductWhatsAppShareButton from './ProductWhatsAppShareButton'
import ProductFacebookShareButton from './ProductFacebookShareButton'

export type StorefrontProductCardProps = {
    product: Product
    store: Pick<StorefrontConfig, 'name' | 'phone' | 'storeBasePath' | 'slug'>
    theme: StoreTheme
    isAdmin?: boolean
    editing?: boolean
    deleting?: boolean
    onEdit?: () => void
    onDelete?: () => void
}

function hasPromotion(product: Product) {
    return Boolean(product.promotionPrice?.trim())
}

function formatPieces(pieces: number) {
    return `${pieces} ${pieces === 1 ? 'pza' : 'pzas'}`
}

export default function StorefrontProductCard({ product, store, theme, isAdmin, editing, deleting, onEdit, onDelete }: StorefrontProductCardProps) {
    const { name: storeName, phone, storeBasePath, slug } = store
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
            {isAdmin ? (
                <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onEdit}
                        aria-label={`Editar ${product.name}`}
                        disabled={editing}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-pink-600 transition hover:bg-pink-700 disabled:pointer-events-none disabled:opacity-60"
                    >
                        {editing ? (
                            <ButtonSpinner className="h-5 w-5 text-white" />
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-white">
                                <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                                <path d="M3 17a1 1 0 001 1h12a1 1 0 100-2H4a1 1 0 00-1 1z" />
                            </svg>
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={onDelete}
                        aria-label={`Eliminar ${product.name}`}
                        disabled={deleting}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-red-600 transition hover:bg-red-700 disabled:pointer-events-none disabled:opacity-60"
                    >
                        {deleting ? <ButtonSpinner className="h-5 w-5 text-white" /> : <FiTrash2 className="h-5 w-5 text-white" />}
                    </button>
                </div>
            ) : null}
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
                    <Card.Description style={{ color: theme.mutedText }}>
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
                        showLabel={false}
                        storeBasePath={storeBasePath}
                        storeSlug={slug}
                        productPath="share"
                        storeName={storeName}
                        className="inline-flex items-center justify-center rounded-full border p-2 text-sm font-semibold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
                        style={{ color: theme.brand, borderColor: theme.brand, backgroundColor: theme.cardBg }}
                    />
                    <ProductFacebookShareButton
                        product={product}
                        showLabel={false}
                        storeBasePath={storeBasePath}
                        storeSlug={slug}
                        productPath="share"
                        storeName={storeName}
                        className="inline-flex items-center justify-center rounded-full border p-2 text-sm font-semibold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
                        style={{ color: '#1877F2', borderColor: '#1877F2', backgroundColor: theme.cardBg }}
                    />
                    {whatsappDigits ? (
                        <ProductWhatsAppButton
                            product={product}
                            whatsappNumber={whatsappDigits}
                            storeBasePath={storeBasePath}
                            storeSlug={slug}
                            productPath="share"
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
