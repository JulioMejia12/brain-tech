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

function isMobileUserAgent() {
    if (typeof navigator === 'undefined') return false
    return /Android|iPhone|iPod|Mobile/i.test(navigator.userAgent)
}

export function buildMobileFacebookSharerUrl(productUrl: string) {
    const url = new URL('https://m.facebook.com/sharer/sharer.php')
    url.searchParams.set('u', productUrl)
    return url.toString()
}

function openFacebookAppSharer(mobileSharerUrl: string, fallbackUrl: string) {
    if (typeof document === 'undefined') return

    const deepLink = `fb://faceweb/f?href=${encodeURIComponent(mobileSharerUrl)}`
    const iframe = document.createElement('iframe')
    iframe.style.display = 'none'
    document.body.appendChild(iframe)

    let appOpened = false
    let timer = 0

    const cleanup = () => {
        window.clearTimeout(timer)
        document.removeEventListener('visibilitychange', onVisibilityChange)
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe)
    }
    const onVisibilityChange = () => {
        if (document.hidden) {
            appOpened = true
            cleanup()
        }
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    timer = window.setTimeout(() => {
        cleanup()
        if (!appOpened && typeof window !== 'undefined') {
            window.open(fallbackUrl, '_blank', 'noopener,noreferrer')
        }
    }, 1500)

    iframe.src = deepLink
}

export function shareProductOnFacebook(
    options: ProductFacebookShareOptions,
): ProductFacebookShareResult | null {
    if (typeof window === 'undefined') return null

    const result = buildProductFacebookShare(options)

    if (isMobileUserAgent()) {
        // En móvil, m.facebook.com permite elegir un grupo; primero intenta abrir la app.
        const mobileSharerUrl = buildMobileFacebookSharerUrl(result.productUrl)
        openFacebookAppSharer(mobileSharerUrl, mobileSharerUrl)
        return result
    }

    window.open(result.facebookUrl, '_blank', 'noopener,noreferrer')
    return result
}
