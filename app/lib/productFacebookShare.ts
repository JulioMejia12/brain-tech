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

export function buildProductFacebookShareMessage(
    product: ShareableProduct,
    storeName?: string,
) {
    const promotionPrice = getPromotionPrice(product)
    const price = promotionPrice
        ? `${promotionPrice} (antes ${product.price})`
        : product.price

    return `${product.name} - ${price} en ${storeName || 'nuestra tienda'}.`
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

    const facebookUrl = new URL('https://www.facebook.com/sharer/sharer.php')
    facebookUrl.searchParams.set('u', productUrl)
    if (message) facebookUrl.searchParams.set('quote', message)
    if (options.hashtag) {
        facebookUrl.searchParams.set('hashtag', options.hashtag.replace(/^#/, ''))
    }

    return { productUrl, message, facebookUrl: facebookUrl.toString() }
}

export function buildProductFacebookShareUrl(options: ProductFacebookShareOptions) {
    return buildProductFacebookShare(options).facebookUrl
}

export function openProductFacebookShare(
    options: ProductFacebookShareOptions,
): ProductFacebookShareResult | null {
    if (typeof window === 'undefined') return null

    const result = buildProductFacebookShare(options)
    window.open(result.facebookUrl, '_blank', 'noopener,noreferrer')
    return result
}

export function shareProductViaFacebook(options: ProductFacebookShareOptions) {
    return openProductFacebookShare(options)
}

function canUseNativeShare() {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false
    // En móvil el share sheet nativo abre la app de Facebook, donde se puede elegir un grupo.
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
}

export async function shareProductOnFacebook(
    options: ProductFacebookShareOptions,
): Promise<ProductFacebookShareResult | null> {
    if (typeof window === 'undefined') return null

    const result = buildProductFacebookShare(options)

    if (canUseNativeShare()) {
        try {
            await navigator.share({
                title: options.product.name,
                text: result.message,
                url: result.productUrl,
            })
            return result
        } catch (error) {
            if ((error as Error)?.name === 'AbortError') return result
        }
    }

    window.open(result.facebookUrl, '_blank', 'noopener,noreferrer')
    return result
}
