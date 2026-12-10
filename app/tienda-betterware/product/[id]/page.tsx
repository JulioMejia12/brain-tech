import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { cache } from 'react'
import StorefrontProductDetail from '@/app/components/storefront/StorefrontProductDetail'
import { betterwareStoreConfig } from '../../storeConfig'
import { getBetterwareProductById } from '../../services/products'

export const revalidate = 300

const getProduct = cache((id: string) => getBetterwareProductById(id))
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.localhub.online'
const store = betterwareStoreConfig

const toAbsoluteUrl = (value: string) => {
    if (!value) return siteUrl
    if (value.startsWith('http://') || value.startsWith('https://')) return value
    return value.startsWith('/') ? `${siteUrl}${value}` : `${siteUrl}/${value}`
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params
    const product = await getProduct(id)
    if (!product) return { metadataBase: new URL(siteUrl), title: 'Producto no encontrado', description: `Producto no encontrado en ${store.name}` }

    const productUrl = `${siteUrl}${store.storeBasePath}/product/${product.id}`
    const shareImageUrl = toAbsoluteUrl(product.image)
    const description = product.description?.trim() || `${product.name} - Disponible en ${store.name} por ${product.price}`
    return {
        metadataBase: new URL(siteUrl),
        title: product.name,
        description,
        alternates: { canonical: productUrl },
        openGraph: { type: 'website', locale: 'es_MX', url: productUrl, siteName: store.name, title: product.name, description, images: [{ url: shareImageUrl, alt: product.name, width: 1200, height: 630 }] },
        twitter: { card: 'summary_large_image', title: product.name, description, images: [shareImageUrl] },
    }
}

export default async function BetterwareProductPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const product = await getProduct(id)
    if (!product) notFound()
    return <StorefrontProductDetail product={product} store={store} />
}
