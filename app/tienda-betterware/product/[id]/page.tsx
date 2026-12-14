import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { cache } from 'react'
import StorefrontProductDetail from '@/app/components/storefront/StorefrontProductDetail'
import { betterwareStoreConfig } from '../../storeConfig'
import { getBetterwareProductById } from '../../services/products'
import { buildProductFacebookShareDescription } from '@/app/lib/productFacebookShare'

export const revalidate = 300

const getProduct = cache((id: string) => getBetterwareProductById(id))
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.localhub.online'
const store = betterwareStoreConfig

const toAbsoluteUrl = (value: string) => {
    if (!value) return siteUrl
    if (value.startsWith('http://') || value.startsWith('https://')) return value
    return value.startsWith('/') ? `${siteUrl}${value}` : `${siteUrl}/${value}`
}

const toShareImageUrl = (value: string) => {
    const absolute = toAbsoluteUrl(value)
    if (!absolute.includes('/upload/')) return absolute
    return absolute.replace('/upload/', '/upload/f_jpg,q_auto:good,c_pad,b_white,w_1200,h_630/')
}

const toShareImageFallbackUrl = (value: string) => {
    const absolute = toAbsoluteUrl(value)
    if (!absolute.includes('/upload/')) return absolute
    return absolute.replace('/upload/', '/upload/f_jpg,q_auto:eco,c_pad,b_white,w_1200,h_630/')
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params
    const product = await getProduct(id)
    if (!product) return { metadataBase: new URL(siteUrl), title: 'Producto no encontrado', description: `Producto no encontrado en ${store.name}` }

    const productUrl = `${siteUrl}${store.storeBasePath}/product/${product.id}`
    const imageUrl = toAbsoluteUrl(product.image)
    const shareImageUrl = toShareImageUrl(product.image)
    const fallbackImageUrl = toShareImageFallbackUrl(product.image)
    const imageType = shareImageUrl !== imageUrl ? 'image/jpeg' : (/\.png(\?|$)/i.test(imageUrl) ? 'image/png' : /\.webp(\?|$)/i.test(imageUrl) ? 'image/webp' : 'image/jpeg')
    const description = buildProductFacebookShareDescription(product, store.name)
    const images = Array.from(new Set([shareImageUrl, fallbackImageUrl])).filter(Boolean).map((url) => ({ url, secureUrl: url, type: imageType, alt: product.name, width: 1200, height: 630 }))
    return {
        metadataBase: new URL(siteUrl),
        title: product.name,
        description,
        alternates: { canonical: productUrl },
        openGraph: { type: 'website', locale: 'es_MX', url: productUrl, siteName: store.name, title: product.name, description, images },
        twitter: { card: 'summary_large_image', title: product.name, description, images: [shareImageUrl] },
        other: { 'og:image:secure_url': shareImageUrl, 'og:image:type': imageType },
    }
}

export default async function BetterwareProductPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const product = await getProduct(id)
    if (!product) notFound()
    return <StorefrontProductDetail product={product} store={store} />
}
