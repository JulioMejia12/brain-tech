import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { cache } from 'react'
import { FaWhatsapp } from 'react-icons/fa'
import { FiHome, FiMenu, FiStar } from 'react-icons/fi'
import BetterwareFooter from '../../BetterwareFooter'
import BetterwareNavBar from '../../BetterwareNavBar'
import MobileMenu from '../../../components/layout/MobileMenu'
import ProductWhatsAppButton from '../../../components/catalog/ProductWhatsAppButton'
import ProductWhatsAppShareButton from '../../../components/catalog/ProductWhatsAppShareButton'
import { getBetterwareStoreConfig } from '../../storeConfig'
import { getBetterwareProductById } from '../../services/products'
import { getWhatsAppDigits } from '../../../lib/productWhatsApp'

export const revalidate = 300

const getProduct = cache((id: string) => getBetterwareProductById(id))

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://brain-tech-kappa.vercel.app'
const store = getBetterwareStoreConfig()
const theme = store.theme

const toAbsoluteUrl = (value: string) => {
    if (!value) return siteUrl
    if (value.startsWith('http://') || value.startsWith('https://')) return value
    return value.startsWith('/') ? `${siteUrl}${value}` : `${siteUrl}/${value}`
}

const toShareImageUrl = (value: string) => {
    const absoluteUrl = toAbsoluteUrl(value)
    if (!absoluteUrl.includes('/upload/')) return absoluteUrl
    return absoluteUrl.replace('/upload/', '/upload/f_jpg,q_auto:good,c_limit,w_1200/')
}

const guessImageType = (url: string) => {
    if (/\.png(\?|$)/i.test(url)) return 'image/png'
    if (/\.webp(\?|$)/i.test(url)) return 'image/webp'
    if (/\.svg(\?|$)/i.test(url)) return 'image/svg+xml'
    return 'image/jpeg'
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params
    const product = await getProduct(id)

    if (!product) {
        return {
            metadataBase: new URL(siteUrl),
            title: 'Producto no encontrado',
            description: `Producto no encontrado en ${store.name}`,
        }
    }

    const productUrl = `${siteUrl}${store.storeBasePath}/product/${product.id}`
    const imageUrl = toAbsoluteUrl(product.image)
    const shareImageUrl = toShareImageUrl(product.image)
    const imageType = shareImageUrl !== imageUrl ? 'image/jpeg' : guessImageType(imageUrl)
    const description =
        product.description?.trim() ||
        `${product.name} - Disponible en ${store.name} por ${product.price}`

    return {
        metadataBase: new URL(siteUrl),
        title: product.name,
        description,
        alternates: {
            canonical: productUrl,
        },
        openGraph: {
            type: 'website',
            locale: 'es_MX',
            url: productUrl,
            siteName: store.name,
            title: product.name,
            description,
            images: [
                {
                    url: shareImageUrl,
                    secureUrl: shareImageUrl,
                    type: imageType,
                    alt: product.name,
                    width: 1200,
                    height: 630,
                },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title: product.name,
            description,
            images: [shareImageUrl],
        },
        other: {
            'og:image:secure_url': shareImageUrl,
            'og:image:type': imageType,
            'og:description': description,
            'twitter:description': description,
        },
    }
}

export default async function BetterwareProductPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const product = await getProduct(id)

    if (!product) notFound()

    const hasPromotion =
        product.promotionPrice != null &&
        String(product.promotionPrice).trim() !== '' &&
        String(product.promotionPrice) !== String(product.price)
    const whatsappDigits = getWhatsAppDigits(store.phone)
    const whatsappHref = whatsappDigits
        ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hola, me interesa el producto ${product.name} de ${store.name}.`)}`
        : null

    return (
        <div className="flex min-h-screen flex-col" style={{ backgroundColor: theme.pageBg, color: theme.text }}>
            <BetterwareNavBar backgroundColor={theme.pageBg} textColor={theme.text} title={store.name} slogan={store.slogan} logo={store.logo} storeBasePath={store.storeBasePath} />
            <main className="flex-1 px-4 py-8 pb-24 sm:px-6 sm:pb-10">
                <div
                    className="mx-auto max-w-5xl overflow-hidden rounded-3xl border"
                    style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
                >
                    <div className="relative h-80 sm:h-[28rem]" style={{ backgroundColor: theme.pageBg }}>
                        {product.image ? (
                            <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                unoptimized
                                style={{ objectFit: 'contain' }}
                            />
                        ) : (
                            <div className="flex h-full items-center justify-center text-sm" style={{ color: theme.mutedText }}>
                                Imagen no disponible
                            </div>
                        )}
                    </div>
                    <div className="p-6 sm:p-8">
                        <p className="mb-2 text-sm font-semibold uppercase tracking-wide" style={{ color: theme.mutedText }}>
                            {product.category || 'Sin categoría'}
                        </p>
                        <h1 className="mb-3 text-3xl font-extrabold" style={{ color: theme.text }}>
                            {product.name}
                        </h1>
                        {hasPromotion ? (
                            <div className="mb-4">
                                <div className="text-sm line-through" style={{ color: theme.mutedText }}>
                                    {product.price}
                                </div>
                                <div className="text-2xl font-bold" style={{ color: theme.text }}>
                                    {product.promotionPrice}
                                </div>
                            </div>
                        ) : (
                            <p className="mb-4 text-2xl font-bold" style={{ color: theme.text }}>
                                {product.price}
                            </p>
                        )}
                        <p className="mb-6 leading-7" style={{ color: theme.mutedText }}>
                            {product.description?.trim() || 'Este producto no tiene descripción disponible por el momento.'}
                        </p>
                        {product.details && product.details.length > 0 ? (
                            <div className="mb-6">
                                <h2 className="mb-2 text-sm font-semibold" style={{ color: theme.text }}>
                                    Detalles
                                </h2>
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
                            <ProductWhatsAppShareButton
                                product={product}
                                label="Compartir"
                                storeBasePath={store.storeBasePath}
                                productPath="detail"
                                storeName={store.name}
                                className="inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
                                style={{ color: theme.brand, borderColor: theme.brand, backgroundColor: theme.cardBg }}
                            />
                            {whatsappDigits ? (
                                <ProductWhatsAppButton
                                    product={product}
                                    whatsappNumber={whatsappDigits}
                                    storeBasePath={store.storeBasePath}
                                    productPath="detail"
                                    label="Pedir"
                                    className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
                                    style={{ backgroundColor: theme.brand, color: theme.onBrand }}
                                />
                            ) : (
                                <span className="text-sm" style={{ color: theme.mutedText }}>
                                    WhatsApp no disponible por el momento.
                                </span>
                            )}
                            <Link
                                href={store.storeBasePath}
                                className="inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition hover:brightness-95"
                                style={{ color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBg }}
                            >
                                Ver más productos
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
            <BetterwareFooter
                backgroundColor={theme.surface}
                textColor={theme.onBrand}
                mutedTextColor="rgba(255,255,255,0.85)"
                borderColor="rgba(255,255,255,0.2)"
            />
            <MobileMenu.Root
                primary={theme.brand}
                backgroundColor={theme.cardBg}
                textColor={theme.text}
                inactiveTextColor={theme.mutedText}
                activeTextColor={theme.onBrand}
            >
                <MobileMenu.Item id="productos" label="Productos" icon={<FiHome className="h-6 w-6" />} href={store.storeBasePath} />
                <MobileMenu.Item id="nosotros" label="Nosotros" icon={<FiMenu className="h-6 w-6" />} href={`${store.storeBasePath}#info`} />
                <MobileMenu.Item id="promos" label="Promos" icon={<FiStar className="h-6 w-6" />} href={`${store.storeBasePath}#promos`} />
                <MobileMenu.Item
                    id="contacto"
                    label="Contáctanos"
                    icon={<span className="rounded-full bg-[#25D366] p-1 text-white"><FaWhatsapp className="h-4 w-4" /></span>}
                    href={whatsappHref ?? undefined}
                    external
                />
            </MobileMenu.Root>
        </div>
    )
}
