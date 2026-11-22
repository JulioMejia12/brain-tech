'use client'
import { Fragment, useMemo, useState, useEffect, useRef, type ReactNode } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

const DEFAULT_NEGOCIO_ID = process.env.NEXT_PUBLIC_BAZARCITO_NEGOCIO_ID || ''

// Spinner simple
function Spinner() {
    return (
        <div className="flex justify-center items-center py-8">
            <svg className="animate-spin h-8 w-8 text-pink-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
            </svg>
        </div>
    )
}
import AdsCarousel from '../../../components/AdsCarousel'
import PromotionsClient from '../../../components/PromotionsClient'
import Image from 'next/image'
import { FiTrash2 } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import FloatingWhatsApp from '@/components/FloatingWhatsApp'
import MobileMenu from './MobileMenu'
import ConfirmModal from '../ui/ConfirmModal'
import ToastMessage, { type ToastType } from '../ui/ToastMessage'
import ButtonSpinner from '../ui/ButtonSpinner'
import EditProductModal from '@/app/components/ui/EditProductModal'
import { useAuth } from '@/contexts/AuthContext'
import type { Product } from '@/app/lib/products'
import MobileStoreHeader, { type MobileStoreHeaderProps } from './MobileStoreHeader'

export type ProductWithPieces = Product & {
    pieces?: number | null
}

type ProductsSellSortOrder = 'az' | 'za' | 'price_asc' | 'price_desc'

function parseCurrencyToNumber(value: string | number | undefined | null) {
    if (value == null) return NaN
    const s = String(value)
    const n = Number(s.replace(/[^0-9.-]/g, ''))
    return Number.isNaN(n) ? NaN : n
}

function sortProductsByOrder(items: ProductWithPieces[], sortOrder: ProductsSellSortOrder) {
    const arr = items.slice()
    switch (sortOrder) {
        case 'az':
            return arr.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'es'))
        case 'za':
            return arr.sort((a, b) => String(b.name || '').localeCompare(String(a.name || ''), 'es'))
        case 'price_asc':
            return arr.sort((a, b) => {
                const na = parseCurrencyToNumber(a.price)
                const nb = parseCurrencyToNumber(b.price)
                if (Number.isNaN(na) && Number.isNaN(nb)) return 0
                if (Number.isNaN(na)) return 1
                if (Number.isNaN(nb)) return -1
                return na - nb
            })
        case 'price_desc':
            return arr.sort((a, b) => {
                const na = parseCurrencyToNumber(a.price)
                const nb = parseCurrencyToNumber(b.price)
                if (Number.isNaN(na) && Number.isNaN(nb)) return 0
                if (Number.isNaN(na)) return 1
                if (Number.isNaN(nb)) return -1
                return nb - na
            })
        default:
            return arr.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'es'))
    }
}

export type ProductCardRenderArgs = {
    product: ProductWithPieces
    primary: string
    secondary: string
    isAdmin: boolean
    editing: boolean
    deleting: boolean
    requesting: boolean
    sharing: boolean
    onEdit: () => void
    onDelete: () => void
    onRequest: () => void
    onShare: () => void
}

type ProductApiItem = {
    id: string | number
    title?: string
    name?: string
    price?: string | number
    image?: string
    description?: string
    negocioId?: number | null
    category?: {
        name?: string
    } | null
    pieces?: number | null
    quantity?: number | null
    stock?: number | null
}

type ToastState = {
    message: string
    type: ToastType
} | null

type Props = {
    heroImage?: string
    title?: string
    bgColor?: string
    primary: string
    secondary: string
    textColor: string
    QuienesSomos?: string
    promos?: Array<string | { id?: string | number; image?: string }>
    promosComponent?: React.ReactNode
    children?: React.ReactNode
    cellPhone?: string
    products?: Product[]
    productsEndpoint?: string
    productMutationBase?: string
    mobileHero?: MobileStoreHeaderProps
    mobileHeroVariant?: 'default' | 'compact-card'
    mobileHeroSubtitle?: string
    renderProductCard?: (args: ProductCardRenderArgs) => ReactNode
}

export type ProductsSellProps = Props

const DEFAULT_PRODUCTS_ENDPOINT = '/api/bazarcito/products'
const SEARCH_DEBOUNCE_MS = 3000

function getOptimizedHeroImage(src?: string) {
    const fallback = 'https://res.cloudinary.com/ddfj0omil/image/upload/q_auto:best,f_auto,dpr_auto,c_fit,w_1600/v1778198183/laptop-store_tbir4n.png'
    if (!src) return fallback

    if (src.includes('/upload/')) {
        return src.replace('/upload/', '/upload/q_auto:best,f_auto,dpr_auto,c_fit,w_1600/')
    }

    return src
}

function mapProductApiItem(it: ProductApiItem): ProductWithPieces {
    const rawPromotionPrice = (it as any).promotionPrice ?? (it as any).promotion_price ?? (it as any).promoPrice ?? ''
    const promotionPriceNumber = Number(String(rawPromotionPrice).replace(/[^0-9.-]/g, ''))
    const promotionPrice = rawPromotionPrice !== '' && !Number.isNaN(promotionPriceNumber)
        ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(promotionPriceNumber)
        : String(rawPromotionPrice || '')

    return {
        id: String(it.id),
        name: it.title || it.name || '',
        price: typeof it.price === 'number' ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(it.price) : String(it.price || ''),
        promotionPrice,
        image: it.image || '/placeholder.png',
        description: it.description || '',
        negocioId: it.negocioId == null ? null : Number(it.negocioId),
        details: Array.isArray((it as any).details) ? (it as any).details.map((d: any) => ({ label: String(d?.label ?? ''), value: String(d?.value ?? '') })) : undefined,
        category: it.category?.name || 'Otros',
        pieces: it.pieces ?? it.quantity ?? it.stock ?? null,
    }
}

const ProductsSell = ({
    heroImage,
    title,
    primary,
    secondary,
    bgColor,
    QuienesSomos,
    promos,
    promosComponent,
    children,
    cellPhone,
    products: productsArray,
    productsEndpoint,
    productMutationBase,
    mobileHero,
    mobileHeroVariant = 'default',
    mobileHeroSubtitle,
    textColor,
    renderProductCard,
}: Props) => {
    const resolvedProductsEndpoint = productsEndpoint || DEFAULT_PRODUCTS_ENDPOINT
    const resolvedProductMutationBase = productMutationBase || resolvedProductsEndpoint.split('?')[0]
    const whatsappDigits = String(cellPhone || '').replace(/[^0-9]/g, '')

    const [products, setProducts] = useState<ProductWithPieces[]>((productsArray || []) as ProductWithPieces[])
    const [loading, setLoading] = useState<boolean>(false)
    const [fetchError, setFetchError] = useState<string | null>(null)
    const SHARE_BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://brain-tech-kappa.vercel.app'

    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const searchQuery = searchParams.get('q')?.trim() ?? ''

    // Local input state to make the search feel instant; debounce updating URL
    const [searchInput, setSearchInput] = useState<string>(searchQuery)
    const searchDebounceRef = useRef<number | null>(null)

    const updateSearchQuery = (value: string) => {
        const params = new URLSearchParams(searchParams.toString())
        if (value.trim()) {
            params.set('q', value)
        } else {
            params.delete('q')
        }
        router.replace(`${pathname}${params.toString() ? `?${params.toString()}` : ''}`, { scroll: false })
    }

    const handleSearchInputChange = (value: string) => {
        setSearchInput(value)
        if (searchDebounceRef.current) {
            clearTimeout(searchDebounceRef.current)
        }
        // debounce updating the url/search params so search only runs after 3 seconds of inactivity
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        searchDebounceRef.current = window.setTimeout(() => {
            updateSearchQuery(value)
        }, SEARCH_DEBOUNCE_MS)
    }

    // sync local input when the external searchQuery changes (e.g. back/forward navigation)
    useEffect(() => {
        setSearchInput(searchQuery)
    }, [searchQuery])

    // cleanup debounce on unmount
    useEffect(() => {
        return () => {
            if (searchDebounceRef.current) {
                clearTimeout(searchDebounceRef.current)
            }
        }
    }, [])

    const [selectedCategory, setSelectedCategory] = useState<string>('Todos')
    const [hasSelectedCategoryManually, setHasSelectedCategoryManually] = useState(false)
    const [pagination, setPagination] = useState({ key: '', count: 15 })
    const [pinnedCategory, setPinnedCategory] = useState<string | null>(null)
    const auth = useAuth()
    const isAdmin = Boolean(auth.user?.role?.name && String(auth.user.role.name).toLowerCase() === 'admin')

    // Edit modal state
    const [editingProduct, setEditingProduct] = useState<ProductWithPieces | null>(null)
    const [isModalOpen, setModalOpen] = useState(false)
    const [deletingIds, setDeletingIds] = useState<string[]>([])
    const [openingEditId, setOpeningEditId] = useState<string | null>(null)
    const [savingProductId, setSavingProductId] = useState<string | null>(null)
    const [requestingIds, setRequestingIds] = useState<string[]>([])
    const [sharingIds, setSharingIds] = useState<string[]>([])
    const [toast, setToast] = useState<ToastState>(null)
    const [productPendingDelete, setProductPendingDelete] = useState<ProductWithPieces | null>(null)
    const resolvedHeroImage = getOptimizedHeroImage(heroImage)
    const storeBasePath = useMemo(() => {
        const parts = String(pathname || '/').split('/').filter(Boolean)
        return parts.length > 0 ? `/${parts[0]}` : ''
    }, [pathname])

    // Apply the store theme into CSS variables so global styles (including
    // the .dark rule that references --secondary) pick up the store colors.
    useEffect(() => {
        try {
            const root = document.documentElement
            const prev = {
                background: getComputedStyle(root).getPropertyValue('--background') || '',
                primary: getComputedStyle(root).getPropertyValue('--primary') || '',
                secondary: getComputedStyle(root).getPropertyValue('--secondary') || '',
                foreground: getComputedStyle(root).getPropertyValue('--foreground') || '',
            }

            if (bgColor) root.style.setProperty('--background', bgColor)
            if (primary) root.style.setProperty('--primary', primary)
            if (secondary) root.style.setProperty('--secondary', secondary)
            if (textColor) root.style.setProperty('--foreground', textColor)

            return () => {
                try {
                    if (prev.background) root.style.setProperty('--background', prev.background)
                    if (prev.primary) root.style.setProperty('--primary', prev.primary)
                    if (prev.secondary) root.style.setProperty('--secondary', prev.secondary)
                    if (prev.foreground) root.style.setProperty('--foreground', prev.foreground)
                } catch (e) {
                    // ignore
                }
            }
        } catch (e) {
            // ignore in non-browser environments
        }
    }, [bgColor, primary, secondary, textColor])

    const categories = useMemo(() => {
        const set = new Set<string>(products.map((p) => p.category || 'Otros'))
        return ['Todos', ...Array.from(set)]
    }, [products])

    const defaultCategory = useMemo(
        () => categories.find((category) => category.trim().toLowerCase() === 'navidad'),
        [categories],
    )
    const activeCategory = hasSelectedCategoryManually ? selectedCategory : defaultCategory ?? selectedCategory

    const [sortOrder, setSortOrder] = useState<ProductsSellSortOrder>('az')
    const sortOptions: Array<{ value: 'az' | 'za' | 'price_asc' | 'price_desc'; label: string }> = [
        { value: 'az', label: 'A - Z' },
        { value: 'za', label: 'Z - A' },
        { value: 'price_asc', label: 'Menor precio' },
        { value: 'price_desc', label: 'Mayor precio' },
    ]

    const isExpanded = pinnedCategory !== null
    const isShowingAllCategories = activeCategory === 'Todos' || isExpanded
    const paginationKey = `${pinnedCategory ?? activeCategory}|${searchInput}|${sortOrder}`
    const visibleCount = isShowingAllCategories
        ? pagination.key === paginationKey ? pagination.count : 15
        : Number.POSITIVE_INFINITY

    useEffect(() => {
        let mounted = true

        const normalized = (productsArray as any[] | undefined)?.map((p) => ({
            ...p,
            pieces: (p as any).pieces ?? (p as any).stock ?? null,
        })) as ProductWithPieces[] | undefined

        if (normalized) {
            setProducts(normalized)
            setFetchError(null)
        } else {
            setProducts([])
        }

        async function refreshProducts() {
            try {
                setLoading(true)
                const res = await fetch(resolvedProductsEndpoint, { cache: 'no-store' })
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}`)
                }

                const body = await res.json()
                const items = Array.isArray(body?.data) ? body.data : []
                const mapped = items.map(mapProductApiItem)

                if (mounted) {
                    setProducts(mapped)
                    setFetchError(null)
                }
            } catch (error: unknown) {
                console.error('Failed to refresh products from API', error)
                if (mounted && !normalized) {
                    setFetchError(error instanceof Error ? error.message : String(error))
                }
            } finally {
                if (mounted) {
                    setLoading(false)
                }
            }
        }

        void refreshProducts()

        return () => {
            mounted = false
        }
    }, [productsArray, resolvedProductsEndpoint])

    const baseFiltered = useMemo(() => products.filter((p) => {
        const matchesSearch = p.name.toLowerCase().includes((searchInput || '').toLowerCase().trim())
        // hide products with 0 stock/pieces for non-admin users
        if (!isAdmin) {
            const raw = (p as any).pieces ?? (p as any).stock ?? (p as any).quantity ?? null
            const qty = raw === '' || raw === null || raw === undefined ? null : Number(raw)
            if (qty === 0) return false
        }

        return matchesSearch
    }), [products, searchInput, isAdmin])

    const allSorted = useMemo(() => sortProductsByOrder(baseFiltered, sortOrder), [baseFiltered, sortOrder])

    const { visible, resultCount, hasMoreProducts } = useMemo(() => {
        if (isExpanded && pinnedCategory) {
            const pinned = allSorted.filter((p) => p.category === pinnedCategory)
            const others = allSorted.filter((p) => p.category !== pinnedCategory)
            return {
                visible: [...pinned, ...others.slice(0, visibleCount)],
                resultCount: allSorted.length,
                hasMoreProducts: others.length > visibleCount,
            }
        }

        if (activeCategory === 'Todos') {
            return {
                visible: allSorted.slice(0, visibleCount),
                resultCount: allSorted.length,
                hasMoreProducts: allSorted.length > visibleCount,
            }
        }

        const categoryProducts = sortProductsByOrder(
            baseFiltered.filter((p) => p.category === activeCategory),
            sortOrder,
        )

        return {
            visible: categoryProducts,
            resultCount: categoryProducts.length,
            hasMoreProducts: true,
        }
    }, [activeCategory, allSorted, baseFiltered, isExpanded, pinnedCategory, sortOrder, visibleCount])

    const buildShareUrl = (product: Product) => {
        const browserOrigin = typeof window !== 'undefined' ? window.location.origin : ''
        const isLocalhost = browserOrigin.includes('localhost') || browserOrigin.includes('127.0.0.1')
        const baseUrl = !browserOrigin || isLocalhost ? SHARE_BASE_URL : browserOrigin
        const normalizedStore = (storeBasePath || '/bazarcito').replace(/^\//, '') || 'bazarcito'
        const useStoreDetailRoute = normalizedStore === 'marron' || normalizedStore === 'cremeria'
        const url = new URL(`${useStoreDetailRoute ? `/${normalizedStore}` : storeBasePath || ''}/product/${product.id}`, baseUrl)

        url.searchParams.set('utm_source', 'whatsapp')
        url.searchParams.set('utm_medium', 'share')
        // Force a unique preview value for every store to bypass scraper caches
        const nonce = `${Date.now()}-${Math.floor(Math.random() * 100000)}`
        url.searchParams.set('preview', nonce)
        url.searchParams.set('force_preview', '1')
        return url.toString()
    }

    const handleRequestProduct = async (product: Product) => {
        const productId = String(product.id)
        try {
            setRequestingIds((prev) => [...prev, productId])
            if (!whatsappDigits) return
            const pageUrl = buildShareUrl(product)
            console.log('Requesting product via WhatsApp: Page URL:', pageUrl)
            const detailsText = (product as any).details && Array.isArray((product as any).details) && (product as any).details.length
                ? (product as any).details
                    .filter((d: any) => (d?.label && String(d.label).trim() !== '') || (d?.value && String(d.value).trim() !== ''))
                    .map((d: any) => `• ${d.label}: ${d.value}`)
                    .join('\n')
                : ''
            const textParts = [pageUrl, '', `Hola, quiero realizar el pedido de ${product.name} por ${product.price}.`]
            if (detailsText) textParts.push('', detailsText)
            textParts.push('', 'Por favor me pueden confirmar disponibilidad.')
            const text = textParts.join('\n')
            window.open(`https://api.whatsapp.com/send?phone=${whatsappDigits}&text=${encodeURIComponent(text)}`, '_blank')
        } finally {
            window.setTimeout(() => {
                setRequestingIds((prev) => prev.filter((id) => id !== productId))
            }, 400)
        }
    }

    const handleShareProduct = async (product: Product) => {
        const productId = String(product.id)
        try {
            setSharingIds((prev) => [...prev, productId])
            const pageUrl = buildShareUrl(product)
            const promoRaw = (product as any).promotionPrice ?? (product as any).promotion_price ?? (product as any).promoPrice ?? null
            const hasPromo = promoRaw != null && String(promoRaw).trim() !== ''
            const priceLines = hasPromo
                ? [`Precio: ~${product.price}~`, `Precio promoción: ${String(promoRaw)}`]
                : [`Precio: ${product.price}`]
            const detailsText = (product as any).details && Array.isArray((product as any).details) && (product as any).details.length
                ? (product as any).details
                    .filter((d: any) => (d?.label && String(d.label).trim() !== '') || (d?.value && String(d.value).trim() !== ''))
                    .map((d: any) => `• ${d.label}: ${d.value}`)
                    .join('\n')
                : ''
            const textParts = [pageUrl, '', `Producto: ${product.name}`, ...priceLines, product.description || `Mira este producto en ${title || 'nuestra tienda'}.`]
            if (detailsText) textParts.push('', detailsText)
            const text = textParts.join('\n')
            window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
        } finally {
            window.setTimeout(() => {
                setSharingIds((prev) => prev.filter((id) => id !== productId))
            }, 400)
        }
    }

    return (
        <div style={{ background: bgColor }}>
            <div className="block sm:hidden xs:block relative z-30 w-full overflow-visible bg-white" style={{ background: primary }}>
                {mobileHero ? (
                    <MobileStoreHeader
                        {...mobileHero}
                        imageSrc={getOptimizedHeroImage(mobileHero.imageSrc || heroImage)}
                        title={mobileHero.title || title}
                    />
                ) : mobileHeroVariant === 'compact-card' ? (
                    <div className="mx-auto px-4 pb-5 pt-4">
                        <div className="overflow-hidden rounded-[28px] border border-white/20 bg-white/10 shadow-[0_18px_50px_rgba(0,0,0,0.16)] backdrop-blur-sm">
                            <div className="px-4 pb-3 pt-4 text-center">
                                <span className="inline-flex rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/85">
                                    {mobileHeroSubtitle || 'Catálogo online'}
                                </span>
                            </div>
                            <div className="px-3 pb-3">
                                <div className="relative overflow-hidden rounded-[24px] bg-[#fffaf6] p-2 shadow-inner">
                                    <Image
                                        src={resolvedHeroImage}
                                        alt={title || 'Hero'}
                                        width={800}
                                        height={800}
                                        priority
                                        quality={100}
                                        sizes="100vw"
                                        className="h-auto max-h-[250px] w-full rounded-[18px] object-contain object-center"
                                    />
                                </div>
                            </div>
                            <div className="px-5 pb-5 text-center">
                                <h1 className="text-2xl font-extrabold tracking-tight text-white">{title}</h1>
                                <p className="mt-1 text-sm text-white/80">Descubre novedades prácticas para tu hogar.</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="relative mx-auto flex min-h-[360px] items-center justify-center px-4 py-4">
                        <Image
                            src={resolvedHeroImage}
                            alt={title || 'Hero'}
                            width={800}
                            height={800}
                            priority
                            quality={100}
                            sizes="100vw"
                            className="h-auto max-h-[520px] w-full object-contain object-center"
                        />
                    </div>
                )}
            </div>

            <section className="max-w-4xl mx-auto px-4 lg:px-0 py-6">
                <div className="mb-5 flex flex-col gap-4 rounded-[28px] bg-white/30 p-4 shadow-[0_12px_30px_rgba(0,0,0,0.08)] backdrop-blur-sm md:p-5">
                    <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
                        <div>
                            <h2 className="text-2xl font-extrabold tracking-tight" style={{ color: secondary }}>Nuestros Productos</h2>
                            <p className="mt-1 text-sm text-gray-700">Explora el catálogo y ordénalo a tu manera.</p>
                        </div>
                        <div className="inline-flex w-fit items-center rounded-full bg-white/85 px-3 py-1 text-sm font-medium text-gray-700 shadow-sm">
                            {resultCount} {resultCount === 1 ? 'producto' : 'productos'}
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-gray-700">Buscar producto</span>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-4 flex items-center text-gray-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103.5 10.5a7.5 7.5 0 0013.15 6.15z" />
                                    </svg>
                                </span>
                                <input
                                    type="text"
                                    value={searchInput}
                                    onChange={(e) => handleSearchInputChange(e.target.value)}
                                    placeholder="Buscar productos"
                                    className="w-full rounded-full border border-white/70 bg-white px-4 py-3 pl-12 text-base text-gray-900 shadow-sm outline-none transition focus:border-pink-400 focus:ring-4 focus:ring-pink-100"
                                />
                                <span className="absolute inset-y-0 right-4 flex items-center">
                                    {searchInput ? (
                                        <button
                                            type="button"
                                            aria-label="Limpiar búsqueda"
                                            onClick={() => {
                                                setSearchInput('')
                                                if (searchDebounceRef.current) {
                                                    clearTimeout(searchDebounceRef.current)
                                                    searchDebounceRef.current = null
                                                }
                                                updateSearchQuery('')
                                            }}
                                            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-500 hover:bg-gray-100"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    ) : null}
                                </span>
                            </div>
                        </label>

                        <div className="flex flex-col gap-2">
                            <span className="text-sm font-medium text-gray-700">Ordenar por</span>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                {sortOptions.map((option) => {
                                    const active = sortOrder === option.value
                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => setSortOrder(option.value)}
                                            className={`min-h-[48px] rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${active ? 'text-white shadow-[0_8px_20px_rgba(236,72,153,0.3)]' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                                            style={active ? { background: primary } : { border: '1px solid rgba(209, 213, 219, 0.9)' }}
                                        >
                                            {option.label}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <span className="text-sm font-medium text-gray-700">Categorías</span>
                            <div className="relative">
                                <select
                                    value={activeCategory}
                                    onChange={(e) => {
                                        const nextCategory = e.target.value
                                        setSelectedCategory(nextCategory)
                                        setHasSelectedCategoryManually(true)
                                        setPinnedCategory(null)
                                        setPagination({ key: `${nextCategory}|${searchInput}|${sortOrder}`, count: 15 })
                                    }}
                                    className="w-full appearance-none rounded-2xl border border-white/70 bg-white px-4 py-3 pr-12 text-sm font-medium text-gray-800 shadow-sm outline-none transition focus:border-pink-400 focus:ring-4 focus:ring-pink-100"
                                >
                                    {categories.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-gray-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                {loading && <Spinner />}
                {fetchError && !loading && (
                    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {fetchError}
                    </div>
                )}
                <>
                    {promosComponent && <section id="promos" className="max-w-4xl mx-auto px-4 lg:px-0 py-6">
                        <h2 className="text-2xl font-extrabold tracking-tight p-4 pl-0" style={{ color: secondary }}>Promociones</h2>
                        <div>
                            {promosComponent ?? <PromotionsClient items={promos} />}
                        </div>
                    </section>}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {visible.map((p) => {
                            if (renderProductCard) {
                                return (
                                    <Fragment key={p.id}>
                                        {renderProductCard({
                                            product: p,
                                            primary,
                                            secondary,
                                            isAdmin,
                                            editing: openingEditId === String(p.id),
                                            deleting: deletingIds.includes(String(p.id)),
                                            requesting: requestingIds.includes(String(p.id)),
                                            sharing: sharingIds.includes(String(p.id)),
                                            onEdit: () => {
                                                console.info('[ProductsSell] opening edit modal for', p)
                                                setOpeningEditId(String(p.id))
                                                setEditingProduct(p)
                                                setModalOpen(true)
                                                window.setTimeout(() => setOpeningEditId((current) => (current === String(p.id) ? null : current)), 250)
                                            },
                                            onDelete: () => setProductPendingDelete(p),
                                            onRequest: () => handleRequestProduct(p),
                                            onShare: () => handleShareProduct(p),
                                        })}
                                    </Fragment>
                                )
                            }

                            return (
                                <div key={p.id} className="relative bg-white rounded-lg shadow overflow-hidden">
                                    <div className="w-full bg-gray-50">
                                        <Image
                                            src={p.image}
                                            alt={p.name}
                                            width={800}
                                            height={600}
                                            style={{ width: '100%', height: 'auto', objectFit: 'contain', objectPosition: 'center' }}
                                        />
                                    </div>
                                    <div className="p-4">
                                        {isAdmin && (
                                            <div className="absolute top-3 right-3 flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        console.info('[ProductsSell] opening edit modal for', p)
                                                        setOpeningEditId(String(p.id))
                                                        setEditingProduct(p)
                                                        setModalOpen(true)
                                                        window.setTimeout(() => setOpeningEditId((current) => (current === String(p.id) ? null : current)), 250)
                                                    }}
                                                    aria-label={`Editar ${p.name}`}
                                                    disabled={openingEditId === String(p.id)}
                                                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-pink-600 hover:bg-pink-700 transition disabled:opacity-60 disabled:pointer-events-none"
                                                >
                                                    {openingEditId === String(p.id) ? (
                                                        <ButtonSpinner className="h-5 w-5 text-white" />
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-white">
                                                            <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                                                            <path d="M3 17a1 1 0 001 1h12a1 1 0 100-2H4a1 1 0 00-1 1z" />
                                                        </svg>
                                                    )}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setProductPendingDelete(p)}
                                                    aria-label={`Eliminar ${p.name}`}
                                                    disabled={deletingIds.includes(String(p.id))}
                                                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-red-600 hover:bg-red-700 transition disabled:opacity-60 disabled:pointer-events-none"
                                                >
                                                    {deletingIds.includes(String(p.id)) ? (
                                                        <ButtonSpinner className="h-5 w-5 text-white" />
                                                    ) : (
                                                        <FiTrash2 className="w-5 h-5 text-white" />
                                                    )}
                                                </button>
                                            </div>
                                        )}
                                        <h3 className="font-semibold text-gray-900">{p.name}</h3>
                                        <p className="text-sm text-gray-600 mt-1">{p.description}</p>
                                        {p.details && p.details.length > 0 && (
                                            <ul className="text-xs text-gray-500 mt-2 space-y-1">
                                                {p.details.slice(0, 3).map((d) => (
                                                    <li key={`${d.label}-${d.value}`}><span className="font-semibold">{d.label}:</span> {d.value}</li>
                                                ))}
                                            </ul>
                                        )}
                                        <div className="mt-3">
                                            <div className="flex flex-col gap-3 min-w-0">
                                                {(() => {
                                                    const promoRaw = (p as any).promotionPrice ?? (p as any).promotion_price ?? (p as any).promoPrice ?? null
                                                    if (promoRaw == null || String(promoRaw).trim() === '') {
                                                        return <div className="text-lg font-bold text-gray-900">{p.price}</div>
                                                    }

                                                    // Try to parse numeric value from the promo (handles formatted strings)
                                                    const parsed = Number(String(promoRaw).replace(/[^0-9.-]/g, ''))
                                                    const hasPositivePromo = !Number.isNaN(parsed) && parsed > 0
                                                    if (!hasPositivePromo) {
                                                        return <div className="text-lg font-bold text-gray-900">{p.price}</div>
                                                    }

                                                    const promoDisplay = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(parsed)
                                                    return (
                                                        <div className="flex flex-col">
                                                            <div className="text-sm text-gray-500 line-through">{p.price}</div>
                                                            <div className="text-lg font-bold" style={{ color: primary }}>{promoDisplay}</div>
                                                        </div>
                                                    )
                                                })()}
                                                {(() => {
                                                    const raw = (p as any).pieces ?? (p as any).stock ?? (p as any).quantity ?? null
                                                    const disp = raw == null || raw === '' ? null : Number(raw)
                                                    return (
                                                        <div className="text-sm text-gray-500">Piezas: {disp == null ? '—' : String(disp)}</div>
                                                    )
                                                })()}
                                                <button
                                                    type="button"
                                                    className="w-full px-4 py-2 rounded text-white text-sm md:text-base whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                                                    style={{ background: primary }}
                                                    title="Abre el chat de WhatsApp para pedir este producto"
                                                    aria-label="Pedir por WhatsApp: abre el chat de WhatsApp"
                                                    disabled={requestingIds.includes(String(p.id))}
                                                    onClick={() => handleRequestProduct(p)}
                                                >
                                                    {requestingIds.includes(String(p.id)) ? (
                                                        <>
                                                            <ButtonSpinner className="h-4 w-4 text-white" />
                                                            <span>Abriendo WhatsApp...</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20">
                                                                <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
                                                            </span>
                                                            <span className="flex flex-col items-start leading-tight">
                                                                <span className="text-sm font-semibold md:text-base">Pedir por WhatsApp</span>
                                                            </span>
                                                        </>
                                                    )}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="w-full px-4 py-2 rounded border border-gray-300 text-gray-800 text-sm md:text-base whitespace-nowrap hover:bg-gray-50 disabled:opacity-70 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                                                    title="Abre WhatsApp para compartir este producto"
                                                    aria-label="Compartir por WhatsApp: abre WhatsApp para compartir"
                                                    disabled={sharingIds.includes(String(p.id))}
                                                    onClick={() => handleShareProduct(p)}
                                                >
                                                    {sharingIds.includes(String(p.id)) ? (
                                                        <>
                                                            <ButtonSpinner className="h-4 w-4 text-gray-800" />
                                                            <span>Abriendo WhatsApp...</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100">
                                                                <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
                                                            </span>
                                                            <span className="flex flex-col items-start leading-tight">
                                                                <span className="text-sm font-semibold md:text-base">Compartir por WhatsApp</span>
                                                            </span>
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                    {hasMoreProducts ? (
                        <div className="mt-6 flex justify-center">
                            <button
                                type="button"
                                className="rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-95"
                                onClick={() => {
                                    if (!isExpanded && activeCategory !== 'Todos') {
                                        setPinnedCategory(activeCategory)
                                        setSelectedCategory('Todos')
                                        setHasSelectedCategoryManually(true)
                                        return
                                    }

                                    setPagination({ key: paginationKey, count: visibleCount + 15 })
                                }}
                            >
                                Ver más
                            </button>
                        </div>
                    ) : null}
                </>
            </section>

            <EditProductModal
                isOpen={isModalOpen}
                key={editingProduct?.id ?? 'none'}
                product={editingProduct}
                isSaving={Boolean(editingProduct) && savingProductId === String(editingProduct?.id)}
                onCancel={() => {
                    setModalOpen(false)
                    setEditingProduct(null)
                }}
                onSave={async (payload: any) => {
                    if (!editingProduct) return
                    setSavingProductId(String(editingProduct.id))
                    const normalizedPieces = payload.pieces ?? null
                    const resolvedNegocioId = payload.negocioId ?? editingProduct.negocioId ?? (DEFAULT_NEGOCIO_ID ? Number(DEFAULT_NEGOCIO_ID) : undefined)
                    // call API
                    try {
                        let res: Response
                        // if imageFile provided, send multipart/form-data so the server can upload it
                        if ((payload as any).imageFile) {
                            const form = new FormData()
                            form.append('title', String(payload.name ?? editingProduct.name))
                            if (payload.description !== undefined) form.append('description', String(payload.description))
                            if (payload.price !== undefined) form.append('price', String(payload.price))
                            if (payload.promotionPrice !== undefined) form.append('promotionPrice', String(payload.promotionPrice))
                            // stock removed from edit payload
                            if (payload.pieces !== undefined) form.append('pieces', String(payload.pieces))
                            if (payload.details !== undefined) form.append('details', JSON.stringify(payload.details))
                            if (resolvedNegocioId !== undefined) form.append('negocioId', String(resolvedNegocioId))
                            if (payload.category) form.append('category', String(payload.category))
                            const file = (payload as any).imageFile as File
                            form.append('imageFile', file)

                            res = await fetch(`${resolvedProductMutationBase}/${editingProduct.id}`, {
                                method: 'PUT',
                                body: form,
                            })
                        } else {
                            res = await fetch(`${resolvedProductMutationBase}/${editingProduct.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ ...payload, negocioId: resolvedNegocioId }),
                            })
                        }
                        if (res.ok) {
                            const body = await res.json()
                            const updated = body.data || null
                            if (updated) {
                                setProducts((prev) => prev.map((it) => {
                                    if (String(it.id) !== String(updated.id)) return it
                                    const newName = String(updated.title || updated.name || payload.name || it.name)
                                    const newDescription = String(updated.description ?? payload.description ?? it.description ?? '')
                                    const newPieces = updated.pieces ?? updated.stock ?? normalizedPieces ?? it.pieces
                                    const newDetails = (updated as any).details ?? payload.details ?? it.details
                                    const newImage = String(updated.image ?? it.image ?? '')
                                    const newNegocioId = updated.negocioId ?? payload.negocioId ?? it.negocioId ?? null
                                    const newCategory = String((updated.category && (updated.category.name || updated.category)) || payload.category || it.category || '')
                                    const newPrice = (updated.price !== undefined && updated.price !== null) ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(updated.price)) : (payload.price ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(payload.price)) : it.price)
                                    const formatPromo = (val: any, fallback: any) => {
                                        if (val === undefined) return fallback
                                        if (val === null) return undefined
                                        const n = Number(val)
                                        if (Number.isNaN(n)) return fallback
                                        return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n)
                                    }
                                    const newPromotionPrice = formatPromo((updated as any).promotionPrice, (payload.promotionPrice !== undefined ? formatPromo(payload.promotionPrice, it.promotionPrice ?? undefined) : it.promotionPrice ?? undefined))
                                    return { ...it, name: newName, description: newDescription, pieces: newPieces, details: newDetails, image: newImage, negocioId: newNegocioId, category: newCategory, price: newPrice, promotionPrice: newPromotionPrice }
                                }))
                            }
                            setToast({ message: 'Producto actualizado correctamente.', type: 'success' })
                        } else {
                            setProducts((prev) => prev.map((it) => (String(it.id) === String(editingProduct.id) ? {
                                ...it,
                                name: String(payload.name ?? it.name),
                                description: String(payload.description ?? it.description),
                                pieces: normalizedPieces ?? it.pieces,
                                image: String(it.image),
                                negocioId: payload.negocioId ?? it.negocioId,
                                category: String(payload.category ?? it.category),
                                price: payload.price ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(payload.price)) : it.price,
                                promotionPrice: payload.promotionPrice === null ? undefined : (payload.promotionPrice ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(payload.promotionPrice)) : it.promotionPrice)
                            } : it)))
                            setToast({ message: 'Producto actualizado localmente.', type: 'success' })
                        }
                    } catch (e) {
                        console.error('Update error', e)
                        setProducts((prev) => prev.map((it) => (String(it.id) === String(editingProduct.id) ? {
                            ...it,
                            name: String(payload.name ?? it.name),
                            description: String(payload.description ?? it.description),
                            pieces: normalizedPieces ?? it.pieces,
                            image: String(it.image),
                            negocioId: payload.negocioId ?? it.negocioId,
                            category: String(payload.category ?? it.category),
                            price: payload.price ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(payload.price)) : it.price,
                            promotionPrice: payload.promotionPrice === null ? undefined : (payload.promotionPrice ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(payload.promotionPrice)) : it.promotionPrice)
                        } : it)))
                        setToast({ message: 'No se pudo actualizar en el servidor; se aplicó localmente.', type: 'error' })
                    } finally {
                        setSavingProductId(null)
                        setModalOpen(false)
                        setEditingProduct(null)
                    }
                }}
            />

            <ConfirmModal
                isOpen={Boolean(productPendingDelete)}
                title="Eliminar producto"
                description={(
                    <>
                        ¿Seguro que quieres eliminar <span className="font-semibold text-gray-900">{productPendingDelete?.name}</span>? Esta acción no se puede deshacer.
                    </>
                )}
                confirmText="Eliminar"
                cancelText="Cancelar"
                variant="danger"
                isLoading={productPendingDelete ? deletingIds.includes(String(productPendingDelete.id)) : false}
                onCancel={() => setProductPendingDelete(null)}
                onConfirm={async () => {
                    const targetProduct = productPendingDelete
                    if (!targetProduct) return
                    const productId = String(targetProduct.id)
                    try {
                        setDeletingIds((prev) => [...prev, productId])
                        const res = await fetch(`${resolvedProductMutationBase}/${targetProduct.id}`, { method: 'DELETE' })
                        if (res.ok || res.status === 204) {
                            setProducts((prev) => prev.filter((it) => String(it.id) !== productId))
                            setToast({ message: 'Producto eliminado correctamente.', type: 'success' })
                            setProductPendingDelete(null)
                        } else {
                            const body = await res.json().catch(() => ({}))
                            console.error('Failed to delete product', body)
                            setToast({ message: `No se pudo eliminar: ${body?.error || res.status}`, type: 'error' })
                        }
                    } catch (e) {
                        console.error('Delete error', e)
                        setToast({ message: 'Error al eliminar el producto.', type: 'error' })
                    } finally {
                        setDeletingIds((prev) => prev.filter((id) => id !== productId))
                    }
                }}
            />

            {toast && (
                <ToastMessage
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            <div className="hidden md:block">
                <FloatingWhatsApp
                    whatsappNumber={whatsappDigits}
                    message={`Hola, me interesan los productos de ${title}. ¿Me pueden compartir información y promociones disponibles?`}
                    className="top-6 right-6 md:top-auto md:bottom-6 md:right-6 lg:bottom-8"
                />
            </div>
            <section id="info" className="max-w-4xl mx-auto px-4 lg:px-0 py-6">
                <h2 className="text-2xl font-bold mb-4" style={{ color: secondary }}>¿Quiénes somos?</h2>
                <p className="text-gray-700 text-base mb-2">
                    {QuienesSomos}
                </p>
            </section>

            {children ? <div>{children}</div> : null}
            <MobileMenu primary={primary} whatsappNumber={whatsappDigits} />
        </div>
    )
}

export default ProductsSell