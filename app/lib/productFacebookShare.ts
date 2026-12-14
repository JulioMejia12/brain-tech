import type { ShareableProduct } from './productWhatsAppShare'

const DEFAULT_SHARE_BASE_URL = 'https://brain-tech-kappa.vercel.app'

export type ProductFacebookShareLinkOptions = {
    storeBasePath?: string
    storeSlug?: string
    shareBaseUrl?: string
    productPath?: 'detail' | 'store' | 'share'
    includePreview?: boolean
}

export type ProductFacebookShareOptions = ProductFacebookShareLinkOptions & {
    product: ShareableProduct
    storeName?: string
    productUrl?: string | null
    quote?: string
    hashtag?: string
}

export type ProductFacebookShareResult = {
    facebookUrl: string
    productUrl: string
    message: string
}

function resolveBaseUrl(shareBaseUrl?: string) {
    const browserOrigin = typeof window !== 'undefined' ? window.location.origin : ''
    const isLocalhost = browserOrigin.includes('localhost') || browserOrigin.includes('127.0.0.1')

    if (browserOrigin && !isLocalhost) return browserOrigin

    return shareBaseUrl || process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SHARE_BASE_URL
}

export function buildProductFacebookShareLink(
    product: Pick<ShareableProduct, 'id'>,
    options: ProductFacebookShareLinkOptions = {},
) {
    const storeBasePath = (options.storeBasePath || '/').replace(/\/+$/, '') || '/'
    const storeSlug = options.storeSlug || (storeBasePath !== '/' ? storeBasePath.replace(/^\//, '') : undefined)
    const productPath = options.productPath ?? 'detail'
    const useShareRoute = productPath === 'share'
    const path = useShareRoute
        ? `/share/product/${encodeURIComponent(product.id)}`
        : productPath === 'store'
            ? storeBasePath
            : `${storeBasePath === '/' ? '' : storeBasePath}/product/${encodeURIComponent(product.id)}`
    const url = new URL(path || '/', resolveBaseUrl(options.shareBaseUrl))

    if (useShareRoute && storeSlug) url.searchParams.set('store', storeSlug)
    url.searchParams.set('utm_source', 'facebook')
    url.searchParams.set('utm_medium', 'share')

    if (options.includePreview ?? (productPath === 'detail' || productPath === 'share')) {
        const nonce = `${Date.now()}-${Math.floor(Math.random() * 100000)}`
        url.searchParams.set('preview', nonce)
        url.searchParams.set('force_preview', '1')
    }

    return url.toString()
}

function getPromotionPrice(product: ShareableProduct) {
    const value =
        product.promotionPrice ?? product.promotion_price ?? product.promoPrice ?? null

    return value != null && String(value).trim() !== '' ? String(value) : null
}

function getDetailsText(product: ShareableProduct) {
    if (!Array.isArray(product.details) || product.details.length === 0) return ''

    return product.details
        .filter(
            (detail) =>
                (detail?.label && String(detail.label).trim() !== '') ||
                (detail?.value && String(detail.value).trim() !== ''),
        )
        .map((detail) => `• ${detail.label}: ${detail.value}`)
        .join('\n')
}

export function buildProductFacebookShareMessage(
    product: ShareableProduct,
    storeName?: string,
) {
    const promotionPrice = getPromotionPrice(product)
    const lines: string[] = [`Producto: ${product.name}`]

    if (product.category) lines.push(`Categoría: ${product.category}`)
    if (promotionPrice) {
        lines.push(`Precio: ${product.price}`, `Precio promoción: ${promotionPrice}`)
    } else {
        lines.push(`Precio: ${product.price}`)
    }

    const description = product.description?.trim()
    if (description) lines.push('', description)

    const detailsText = getDetailsText(product)
    if (detailsText) lines.push('', detailsText)

    if (storeName) lines.push('', `Disponible en ${storeName}.`)

    return lines.join('\n')
}

export function buildProductFacebookShareDescription(
    product: ShareableProduct,
    storeName?: string,
) {
    const promotionPrice = getPromotionPrice(product)
    const parts: string[] = []

    if (product.category) parts.push(`Categoría: ${product.category}`)
    parts.push(
        promotionPrice
            ? `Precio: ${product.price} (promoción: ${promotionPrice})`
            : `Precio: ${product.price}`,
    )

    const description = product.description?.trim()
    if (description) parts.push(description)

    const detailsText = getDetailsText(product)
    if (detailsText) parts.push(detailsText.replace(/\n/g, ' · ').replace(/•\s*/g, ''))

    if (storeName) parts.push(`Disponible en ${storeName}`)

    return parts.join(' · ')
}

export function buildProductFacebookShare(
    options: ProductFacebookShareOptions,
): ProductFacebookShareResult {
    const productUrl =
        options.productUrl ??
        buildProductFacebookShareLink(options.product, options)
    const message =
        options.quote?.trim() ||
        buildProductFacebookShareMessage(options.product, options.storeName)

    // Facebook solo respeta el parámetro `u` en el sharer web actual.
    // Enviar `quote`/`hashtag` provoca errores al publicar en grupos.
    const facebookUrl = new URL('https://www.facebook.com/sharer/sharer.php')
    facebookUrl.searchParams.set('u', productUrl)

    return { productUrl, message, facebookUrl: facebookUrl.toString() }
}
