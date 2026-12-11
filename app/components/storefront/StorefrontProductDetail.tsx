import Image from 'next/image'
import Link from 'next/link'
import { FaWhatsapp } from 'react-icons/fa'
import { FiHome, FiMenu, FiStar } from 'react-icons/fi'
import type { Product } from '@/app/lib/products/types'
import type { StorefrontConfig } from '@/app/lib/storefrontConfig'
import { getWhatsAppDigits } from '@/app/lib/productWhatsApp'
import ProductWhatsAppButton from '@/app/components/catalog/ProductWhatsAppButton'
import ProductWhatsAppShareButton from '@/app/components/catalog/ProductWhatsAppShareButton'
import ProductFacebookShareButton from '@/app/components/catalog/ProductFacebookShareButton'
import MobileMenu, { MobileMenuItem } from '@/app/components/layout/MobileMenu'
import StorefrontNavBar from './StorefrontNavBar'
import StorefrontFooter from './StorefrontFooter'

export default function StorefrontProductDetail({ product, store }: { product: Product; store: StorefrontConfig }) {
    const theme = store.theme
    const hasPromotion = product.promotionPrice != null && String(product.promotionPrice).trim() !== '' && String(product.promotionPrice) !== String(product.price)
    const whatsappDigits = getWhatsAppDigits(store.phone)
    const whatsappHref = whatsappDigits ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hola, me interesa el producto ${product.name} de ${store.name}.`)}` : null

    return (
        <div className="flex min-h-screen flex-col" style={{ backgroundColor: theme.pageBg, color: theme.text }}>
            <StorefrontNavBar store={store} />
            <main className="flex-1 px-4 py-8 pb-24 sm:px-6 sm:pb-10">
                <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border" style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}>
                    <div className="relative h-80 sm:h-[28rem]" style={{ backgroundColor: theme.pageBg }}>
                        {product.image ? (
                            <Image src={product.image} alt={product.name} fill unoptimized style={{ objectFit: 'contain' }} />
                        ) : (
                            <div className="flex h-full items-center justify-center text-sm" style={{ color: theme.mutedText }}>Imagen no disponible</div>
                        )}
                    </div>
                    <div className="p-6 sm:p-8">
                        <p className="mb-2 text-sm font-semibold uppercase tracking-wide" style={{ color: theme.mutedText }}>{product.category || 'Sin categoría'}</p>
                        <h1 className="mb-3 text-3xl font-extrabold" style={{ color: theme.text }}>{product.name}</h1>
                        {hasPromotion ? (
                            <div className="mb-4">
                                <div className="text-sm line-through" style={{ color: theme.mutedText }}>{product.price}</div>
                                <div className="text-2xl font-bold" style={{ color: theme.text }}>{product.promotionPrice}</div>
                            </div>
                        ) : (
                            <p className="mb-4 text-2xl font-bold" style={{ color: theme.text }}>{product.price}</p>
                        )}
                        <p className="mb-6 leading-7" style={{ color: theme.mutedText }}>{product.description?.trim() || 'Este producto no tiene descripción disponible por el momento.'}</p>
                        {product.details && product.details.length > 0 ? (
                            <div className="mb-6">
                                <h2 className="mb-2 text-sm font-semibold" style={{ color: theme.text }}>Detalles</h2>
                                <ul className="space-y-1 text-sm" style={{ color: theme.mutedText }}>
                                    {product.details.map((detail, index) => (
                                        <li key={`${detail.label}-${detail.value}-${index}`} className="flex gap-2">
                                            <span className="font-semibold" style={{ color: theme.text }}>{detail.label}:</span>
                                            <span>{detail.value}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : null}
                        <div className="flex flex-wrap items-center gap-3">
                            <ProductWhatsAppShareButton product={product} showLabel={false} storeBasePath={store.storeBasePath} storeSlug={store.slug} productPath="share" storeName={store.name} className="inline-flex items-center justify-center rounded-full border p-2.5 text-sm font-semibold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70" style={{ color: theme.brand, borderColor: theme.brand, backgroundColor: theme.cardBg }} />
                            <ProductFacebookShareButton product={product} showLabel={false} storeBasePath={store.storeBasePath} storeSlug={store.slug} productPath="share" storeName={store.name} className="inline-flex items-center justify-center rounded-full border p-2.5 text-sm font-semibold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70" style={{ color: '#1877F2', borderColor: '#1877F2', backgroundColor: theme.cardBg }} />
                            {whatsappDigits ? (
                                <ProductWhatsAppButton product={product} whatsappNumber={whatsappDigits} storeBasePath={store.storeBasePath} storeSlug={store.slug} productPath="share" label="Pedir" className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70" style={{ backgroundColor: theme.brand, color: theme.onBrand }} />
                            ) : (
                                <span className="text-sm" style={{ color: theme.mutedText }}>WhatsApp no disponible por el momento.</span>
                            )}
                            <Link href={store.storeBasePath} className="inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition hover:brightness-95" style={{ color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBg }}>Ver más productos</Link>
                        </div>
                    </div>
                </div>
            </main>
            <StorefrontFooter store={store} />
            <MobileMenu primary={theme.brand} backgroundColor={theme.cardBg} textColor={theme.text} inactiveTextColor={theme.mutedText} activeTextColor={theme.onBrand}>
                <MobileMenuItem id="productos" label="Productos" icon={<FiHome className="h-6 w-6" />} href={store.storeBasePath} />
                <MobileMenuItem id="nosotros" label="Nosotros" icon={<FiMenu className="h-6 w-6" />} href={`${store.storeBasePath}#info`} />
                <MobileMenuItem id="promos" label="Promos" icon={<FiStar className="h-6 w-6" />} href={`${store.storeBasePath}#promos`} />
                <MobileMenuItem id="contacto" label="Contáctanos" icon={<span className="rounded-full bg-[#25D366] p-1 text-white"><FaWhatsapp className="h-4 w-4" /></span>} href={whatsappHref ?? undefined} external />
            </MobileMenu>
        </div>
    )
}
