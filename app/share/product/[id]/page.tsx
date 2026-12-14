import Image from 'next/image'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { storefronts } from '@/app/lib/stores/registry'
import { productServiceBySlug } from '@/app/lib/stores/productServices'
import { buildProductFacebookShareDescription } from '@/app/lib/productFacebookShare'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.localhub.online'

const toAbsoluteUrl = (value: string) => {
    if (!value) return siteUrl
    return value.startsWith('http') ? value : `${siteUrl}${value}`
}
const toShareImageUrl = (value: string) => {
    const absolute = toAbsoluteUrl(value)
    if (!absolute.includes('/upload/')) return absolute
    return absolute.replace('/upload/', '/upload/f_jpg,q_auto:good,c_pad,b_white,w_1200,h_630/')
}

function toShareImageFallbackUrl(value: string) {
    const absolute = toAbsoluteUrl(value)
    if (!absolute.includes('/upload/')) return absolute
    // Lighter fallback for very heavy originals (common WhatsApp scraper limit issues).
    return absolute.replace('/upload/', '/upload/f_jpg,q_auto:eco,c_pad,b_white,w_1200,h_630/')
}

function getShareImageUrls(value: string) {
    const optimized = toShareImageUrl(value)
    const fallback = toShareImageFallbackUrl(value)
    const urls = [optimized, fallback].filter(Boolean)
    return Array.from(new Set(urls))
}
function getStoreFromSearchParams(searchParams?: { [key: string]: string | string[] | undefined }) {
    const rawStore = searchParams?.store
    const store = Array.isArray(rawStore) ? rawStore[0] : rawStore
    const bySlug = storefronts.find((s) => s.slug === store)
    if (bySlug) return bySlug.slug
    const rawNegocio = searchParams?.negocioId
    const negocioId = Array.isArray(rawNegocio) ? rawNegocio[0] : rawNegocio
    const byNegocio = storefronts.find((s) => String(s.negocioId) === String(negocioId))
    return byNegocio?.slug || 'bazarcito'
}
async function getProductByStore(store: string, id: string) {
    const fn = productServiceBySlug[store]
    return fn ? fn(id) : productServiceBySlug['bazarcito'](id)
}
function getStoreConfig(store: string) {
    const found = storefronts.find((s) => s.slug === store)
    if (found) return { name: found.name, accent: found.theme.brand, background: found.theme.pageBg, listingHref: found.storeBasePath, detailHref: `${found.storeBasePath}/product`, descriptionFallback: `Disponible en ${found.name}.` }
    return { name: 'Bazarcito', accent: '#db2777', background: '#fff4fb', listingHref: '/bazarcito', detailHref: '/bazarcito/product', descriptionFallback: 'Disponible en Bazarcito.' }
}

export async function generateMetadata({ params, searchParams }: { params: Promise<{ id: string }>; searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }): Promise<Metadata> {
    try {
        const { id } = await params
        const resolvedSearchParams = searchParams ? await searchParams : undefined
        const store = getStoreFromSearchParams(resolvedSearchParams)
        const storeConfig = getStoreConfig(store)
        const product = await getProductByStore(store, id)
        if (!product) return { metadataBase: new URL(siteUrl), title: 'Producto no encontrado', description: `Producto no encontrado en ${storeConfig.name}` }
        const shareUrl = `${siteUrl}/share/product/${product.id}?store=${store}`
        const imageUrl = toAbsoluteUrl(product.image)
        const shareImageUrls = getShareImageUrls(product.image)
        const primaryShareImageUrl = shareImageUrls[0] || imageUrl
        const imageType = primaryShareImageUrl !== imageUrl ? 'image/jpeg' : (/\.png(\?|$)/i.test(imageUrl) ? 'image/png' : /\.webp(\?|$)/i.test(imageUrl) ? 'image/webp' : 'image/jpeg')
        const description = buildProductFacebookShareDescription(product, storeConfig.name)
        return {
            metadataBase: new URL(siteUrl),
            title: product.name,
            description,
            alternates: { canonical: shareUrl },
            openGraph: { type: 'website', locale: 'es_MX', url: shareUrl, siteName: storeConfig.name, title: product.name, description, images: shareImageUrls.map((url) => ({ url, secureUrl: url, type: imageType, alt: product.name, width: 1200, height: 630 })) },
            twitter: { card: 'summary_large_image', title: product.name, description, images: [primaryShareImageUrl] },
            other: { 'og:image:secure_url': primaryShareImageUrl, 'og:image:type': imageType },
        }
    } catch {
        return { metadataBase: new URL(siteUrl), title: 'Producto', description: 'Vista previa de producto' }
    }
}

export default async function ShareProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
    const { id } = await params
    const resolvedSearchParams = searchParams ? await searchParams : undefined
    const store = getStoreFromSearchParams(resolvedSearchParams)
    const storeConfig = getStoreConfig(store)
    const product = await getProductByStore(store, id)
    const isPreview = resolvedSearchParams?.preview !== undefined
    if (!product) notFound()
    if (!isPreview) redirect(`${storeConfig.detailHref}/${product.id}`)
    return (
        <main className="min-h-screen px-4 py-8" style={{ background: storeConfig.background }}>
            <article className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-white/70 bg-white shadow-sm">
                <div className="relative aspect-[4/5] w-full bg-gray-100">
                    <Image src={product.image} alt={product.name} fill priority sizes="(max-width: 768px) 100vw, 768px" className="object-contain" />
                </div>
                <div className="space-y-4 p-6">
                    <p className="text-sm font-semibold uppercase tracking-wide" style={{ color: storeConfig.accent }}>{product.category}</p>
                    <h1 className="text-3xl font-extrabold text-gray-900">{product.name}</h1>
                    <p className="text-2xl font-bold text-gray-900">{product.price}</p>
                    <p className="text-base leading-7 text-gray-700">{product.description?.trim() || storeConfig.descriptionFallback}</p>
                    <div className="flex flex-wrap gap-3 pt-2">
                        <Link href={`${storeConfig.detailHref}/${product.id}`} className="inline-flex items-center rounded-full px-5 py-3 text-sm font-semibold text-white" style={{ background: storeConfig.accent }}>Ver producto</Link>
                        <Link href={storeConfig.listingHref} className="inline-flex items-center rounded-full border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700">Ir a {storeConfig.name}</Link>
                    </div>
                </div>
            </article>
        </main>
    )
}
