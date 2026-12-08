'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { FaWhatsapp } from 'react-icons/fa'
import { FiCheckCircle, FiHome, FiMenu, FiStar } from 'react-icons/fi'
import type { Product } from '../lib/products'
import { getWhatsAppDigits } from '../lib/productWhatsApp'
import ProductGridLayout from '../components/catalog/ProductGridLayout'
import ProductFilters from '../components/catalog/ProductFilters'
import PromotionsSection from '../components/catalog/PromotionsSection'
import StorefrontCatalogDownloads from '../components/catalog/StorefrontCatalogDownloads'
import StorefrontProductCard from '../components/catalog/StorefrontProductCard'
import ConfirmModal from '../components/ui/ConfirmModal'
import EditProductModal from '../components/ui/EditProductModal'
import ToastMessage, { type ToastType } from '../components/ui/ToastMessage'
import { useAuth } from '@/contexts/AuthContext'
import BetterwareNavBar from './BetterwareNavBar'
import BetterwareFooter from './BetterwareFooter'
import MobileMenu from '../components/layout/MobileMenu'
import type { BetterwareStoreConfig } from './storeConfig'
import { useProductCatalog } from './useProductCatalog'

type ProductWithPieces = Product & { pieces?: number | null }

type Props = {
    products: Product[]
    store: BetterwareStoreConfig
}

type ToastState = { message: string; type: ToastType } | null

type CatalogItem = {
    id: number
    name: string
    categoria?: string | null
}

type EditProductPayload = {
    name?: string
    description?: string
    pieces?: number | null
    price?: number | null
    promotionPrice?: string | null
    stock?: number | null
    negocioId?: number | null
    category?: string
    details?: { label: string; value: string }[]
    imageFile?: File | null
}

type UpdatedProductResponse = {
    title?: string
    name?: string
    description?: string
    price?: number | string | null
    promotionPrice?: number | string | null
    pieces?: number | null
    stock?: number | null
    details?: { label: string; value: string }[]
    image?: string | null
    negocioId?: number | null
    category?: { name?: string } | string | null
}

export default function BetterwareClientPage({ products: initialProducts, store }: Props) {
    const theme = store.theme
    const auth = useAuth()
    const isAdmin = Boolean(auth.user?.role?.name && String(auth.user.role.name).toLowerCase() === 'admin')
    const [products, setProducts] = useState<ProductWithPieces[]>(initialProducts)
    const [editingProduct, setEditingProduct] = useState<ProductWithPieces | null>(null)
    const [isModalOpen, setModalOpen] = useState(false)
    const [openingEditId, setOpeningEditId] = useState<string | null>(null)
    const [savingProductId, setSavingProductId] = useState<string | null>(null)
    const [deletingIds, setDeletingIds] = useState<string[]>([])
    const [productPendingDelete, setProductPendingDelete] = useState<ProductWithPieces | null>(null)
    const [toast, setToast] = useState<ToastState>(null)
    const [catalogs, setCatalogs] = useState<CatalogItem[]>([])
    const {
        rawSearchQuery,
        searchInput,
        sortOrder,
        selectedCategory,
        categories,
        visibleProducts,
        resultCount,
        hasMoreProducts,
        setSortOrder,
        handleSearchChange,
        handleCategoryChange,
        handleLoadMore,
    } = useProductCatalog(products)

    const whatsappDigits = getWhatsAppDigits(store.phone)
    const whatsappHref = whatsappDigits
        ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hola, me interesan los productos de ${store.name}.`)}`
        : null

    async function handleConfirmDelete() {
        if (!productPendingDelete) return
        const id = String(productPendingDelete.id)
        setDeletingIds((prev) => [...prev, id])
        setProductPendingDelete(null)
        try {
            const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
            if (res.ok) {
                setProducts((prev) => prev.filter((p) => String(p.id) !== id))
                setToast({ message: 'Producto eliminado correctamente.', type: 'success' })
            } else {
                setToast({ message: 'No se pudo eliminar el producto.', type: 'error' })
            }
        } catch {
            setToast({ message: 'Error al eliminar el producto.', type: 'error' })
        } finally {
            setDeletingIds((prev) => prev.filter((x) => x !== id))
        }
    }

    useEffect(() => {
        let mounted = true

        async function loadCurrentCatalog() {
            try {
                const res = await fetch(`/api/catalog?negocioId=${encodeURIComponent(String(store.negocioId))}`, { cache: 'no-store' })
                const json = await res.json().catch(() => ({})) as { data?: CatalogItem[] }
                if (!res.ok || !mounted) return

                setCatalogs(Array.isArray(json?.data) ? json.data : [])
            } catch {
                if (mounted) setCatalogs([])
            }
        }

        void loadCurrentCatalog()

        return () => {
            mounted = false
        }
    }, [store.negocioId])

    const themeStyle = {
        backgroundColor: theme.pageBg,
        color: theme.text,
        '--primary': theme.brand,
        '--secondary': theme.brandStrong,
        '--background': theme.pageBg,
    } as CSSProperties

    return (
        <div className="flex min-h-screen flex-col" style={themeStyle}>
            <BetterwareNavBar
                backgroundColor={theme.pageBg}
                textColor={theme.text}
                title={store.name}
                slogan={store.slogan}
                logo={store.logo}
                query={searchInput}
                onQueryChange={handleSearchChange}
            />
            <main className="flex-1 pb-24 sm:pb-0" style={{ backgroundColor: theme.pageBg, color: theme.text }}>
                <PromotionsSection
                    id="promos"
                    title="Promociones"
                    textColor={theme.onBrand}
                    mutedTextColor="rgba(255,255,255,0.85)"
                    backgroundColor={theme.surface}
                    accentColor={theme.accent}
                    negocioId={store.negocioId}
                    whatsappNumber={store.phone}
                    storeName={store.name}
                    emptyMessage="No hay promociones disponibles por el momento."
                />

                <ProductFilters.Root
                    searchValue={searchInput}
                    onSearchChange={handleSearchChange}
                    sortValue={sortOrder}
                    onSortChange={setSortOrder}
                    categories={categories}
                    categoryValue={selectedCategory}
                    onCategoryChange={handleCategoryChange}
                    primary={theme.brand}
                    textColor={theme.text}
                    backgroundColor="rgba(255,255,255,0.92)"
                    borderColor={theme.border}
                >
                    <div className="sm:hidden">
                        <ProductFilters.Search />
                    </div>
                    <ProductFilters.Sort />
                    <ProductFilters.Categories />
                </ProductFilters.Root>

                <ProductGridLayout
                    textColor={theme.text}
                    mutedTextColor={theme.mutedText}
                    borderColor={theme.border}
                    id="productos"
                    title="Productos"
                    description={
                        resultCount > 0
                            ? `${resultCount} ${resultCount === 1 ? 'producto disponible' : 'productos disponibles'}`
                            : rawSearchQuery
                                ? `Sin resultados para "${rawSearchQuery}"`
                                : 'Catálogo en actualización'
                    }
                    action={
                        whatsappHref ? (
                            <a
                                href={whatsappHref}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition hover:brightness-95"
                                style={{ backgroundColor: theme.brand, color: theme.onBrand }}
                                title="Abre el chat de WhatsApp para pedir"
                                aria-label="Pedir por WhatsApp: abre el chat de WhatsApp"
                            >
                                <FaWhatsapp className="h-4 w-4" />
                                Pedir por WhatsApp
                            </a>
                        ) : null
                    }
                    items={visibleProducts}
                    getItemKey={(product) => product.id}
                    renderItem={(product) => (
                        <StorefrontProductCard
                            product={product}
                            store={store}
                            theme={theme}
                            isAdmin={isAdmin}
                            editing={openingEditId === String(product.id)}
                            deleting={deletingIds.includes(String(product.id))}
                            onEdit={() => {
                                setOpeningEditId(String(product.id))
                                setEditingProduct(product)
                                setModalOpen(true)
                                window.setTimeout(() => setOpeningEditId((current) => (current === String(product.id) ? null : current)), 250)
                            }}
                            onDelete={() => setProductPendingDelete(product)}
                        />
                    )}
                    emptyMessage={
                        rawSearchQuery
                            ? `No se encontraron productos para "${rawSearchQuery}".`
                            : 'No hay productos disponibles por el momento.'
                    }
                    footer={
                        hasMoreProducts ? (
                            <button
                                type="button"
                                className="rounded-full px-6 py-2.5 text-sm font-semibold shadow-sm transition hover:brightness-95"
                                style={{ backgroundColor: theme.brand, color: theme.onBrand }}
                                onClick={handleLoadMore}
                            >
                                Ver más productos
                            </button>
                        ) : null
                    }
                />

                <section id="vender" className="mx-auto max-w-7xl px-5 pb-14 sm:px-8">
                    <div
                        className="rounded-3xl border p-6 sm:p-8"
                        style={{ backgroundColor: theme.cardBg, borderColor: theme.border, color: theme.text }}
                    >
                        <h2 className="text-2xl font-bold" style={{ color: theme.text }}>
                            Conviértete en Asociado Betterware y Tupperware
                        </h2>
                        <p className="mt-3 max-w-3xl text-sm leading-6 font-semibold" style={{ color: theme.mutedText }}>
                            Empieza a vender productos Betterware ó Tupperware y genera ingresos extra con horarios flexibles y apoyo de nuestro equipo.
                        </p>
                        <ul className="mt-4 space-y-2 text-sm leading-6" style={{ color: theme.mutedText }}>
                            <li className="flex items-start gap-2">
                                <FiCheckCircle className="mt-0.5 shrink-0 text-green-600" />
                                <span>Gana por tus ventas</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <FiCheckCircle className="mt-0.5 shrink-0 text-green-600" />
                                <span>Productos fáciles de vender</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <FiCheckCircle className="mt-0.5 shrink-0 text-green-600" />
                                <span>Atención personalizada</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <FiCheckCircle className="mt-0.5 shrink-0 text-green-600" />
                                <span>Crece con nosotros</span>
                            </li>
                        </ul>
                        {whatsappHref ? (
                            <div className="mt-4 flex flex-wrap items-center gap-3">
                                <a
                                    href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent('Hola, me interesa convertirme en asociado Betterware y Tupperware. ¿Me pueden compartir más información?')}`}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    className="rounded-full px-4 py-2 text-sm font-semibold text-white transition hover:brightness-95"
                                    style={{ background: theme.brand }}
                                >
                                    Contáctanos por WhatsApp
                                </a>
                            </div>
                        ) : null}
                    </div>
                </section>

                {catalogs.length > 0 ? (
                    <section id="catalogos" className="mx-auto max-w-7xl px-5 pb-14 sm:px-8">
                        <div
                            className="rounded-3xl border p-6 sm:p-8"
                            style={{ backgroundColor: theme.cardBg, borderColor: theme.border, color: theme.text }}
                        >
                            <h2 className="text-2xl font-bold" style={{ color: theme.text }}>
                                Catálogos
                            </h2>
                            <p className="mt-3 max-w-3xl text-sm leading-6" style={{ color: theme.mutedText }}>
                                Solicita el catálogo que necesites por WhatsApp.
                            </p>

                            <StorefrontCatalogDownloads
                                catalogs={catalogs}
                                negocioId={String(store.negocioId)}
                                whatsappNumber={store.phone}
                                borderColor={theme.brand}
                                textColor={theme.brandStrong}
                                badgeClassName="bg-cyan-100 text-cyan-700"
                                helperText="Catálogo listo para descargar."
                            />
                        </div>
                    </section>
                ) : null}

                <section id="info" className="mx-auto max-w-7xl px-5 pb-14 sm:px-8">
                    <div
                        className="rounded-3xl border p-6 sm:p-8"
                        style={{ backgroundColor: theme.cardBg, borderColor: theme.border, color: theme.text }}
                    >
                        <h2 className="text-2xl font-bold" style={{ color: theme.text }}>
                            Nosotros
                        </h2>
                        <p className="mt-3 max-w-3xl text-sm leading-6" style={{ color: theme.mutedText }}>
                            En Tienda Betterware encontrarás productos prácticos para tu hogar, con atención directa por WhatsApp y un catálogo pensado para facilitar tus compras.
                        </p>
                    </div>
                </section>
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
                <MobileMenu.Item id="productos" label="Productos" icon={<FiHome className="h-6 w-6" />} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
                <MobileMenu.Item id="nosotros" label="Nosotros" icon={<FiMenu className="h-6 w-6" />} targetId="info" />
                <MobileMenu.Item id="promos" label="Promos" icon={<FiStar className="h-6 w-6" />} targetId="promos" />
                <MobileMenu.Item
                    id="contacto"
                    label="Contáctanos"
                    icon={<span className="rounded-full bg-[#25D366] p-1 text-white"><FaWhatsapp className="h-4 w-4" /></span>}
                    href={whatsappHref ?? undefined}
                    external
                />
            </MobileMenu.Root>

            <EditProductModal
                isOpen={isModalOpen}
                key={editingProduct?.id ?? 'none'}
                product={editingProduct}
                isSaving={Boolean(editingProduct) && savingProductId === String(editingProduct?.id)}
                onCancel={() => {
                    setModalOpen(false)
                    setEditingProduct(null)
                }}
                onSave={async (payload: EditProductPayload) => {
                    if (!editingProduct) return
                    const id = String(editingProduct.id)
                    setSavingProductId(id)
                    const resolvedNegocioId = payload.negocioId ?? editingProduct.negocioId ?? (store.negocioId ? Number(store.negocioId) : undefined)
                    try {
                        let res: Response
                        if (payload.imageFile) {
                            const form = new FormData()
                            form.append('title', String(payload.name ?? editingProduct.name))
                            if (payload.description !== undefined) form.append('description', String(payload.description))
                            if (payload.price !== undefined && payload.price !== null) form.append('price', String(payload.price))
                            if (payload.promotionPrice !== undefined && payload.promotionPrice !== null) form.append('promotionPrice', String(payload.promotionPrice))
                            if (payload.pieces !== undefined && payload.pieces !== null) form.append('pieces', String(payload.pieces))
                            if (payload.details !== undefined) form.append('details', JSON.stringify(payload.details))
                            if (resolvedNegocioId !== undefined) form.append('negocioId', String(resolvedNegocioId))
                            if (payload.category) form.append('category', String(payload.category))
                            form.append('imageFile', payload.imageFile)
                            res = await fetch(`/api/products/${id}`, { method: 'PUT', body: form })
                        } else {
                            res = await fetch(`/api/products/${id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ ...payload, negocioId: resolvedNegocioId }),
                            })
                        }
                        if (res.ok) {
                            const body = (await res.json().catch(() => ({}))) as { data?: UpdatedProductResponse | null }
                            const updated = body.data ?? null
                            if (updated) {
                                setProducts((prev) => prev.map((it) => {
                                    if (String(it.id) !== id) return it
                                    const fmt = (v: number | string) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(v))
                                    const newPrice = updated.price != null ? fmt(updated.price) : (payload.price ? fmt(payload.price) : it.price)
                                    const promoRaw = updated.promotionPrice ?? payload.promotionPrice
                                    const newPromotionPrice = promoRaw === null ? undefined : (promoRaw !== undefined && String(promoRaw) !== '' ? fmt(promoRaw) : it.promotionPrice)
                                    const updatedCategory = typeof updated.category === 'object' && updated.category ? updated.category.name : updated.category
                                    return {
                                        ...it,
                                        name: String(updated.title || updated.name || payload.name || it.name),
                                        description: String(updated.description ?? payload.description ?? it.description ?? ''),
                                        pieces: updated.pieces ?? updated.stock ?? payload.pieces ?? it.pieces,
                                        details: updated.details ?? payload.details ?? it.details,
                                        image: String(updated.image ?? it.image ?? ''),
                                        negocioId: updated.negocioId ?? payload.negocioId ?? it.negocioId ?? null,
                                        category: String(updatedCategory || payload.category || it.category || ''),
                                        price: newPrice,
                                        promotionPrice: newPromotionPrice,
                                    }
                                }))
                            }
                            setToast({ message: 'Producto actualizado correctamente.', type: 'success' })
                            setModalOpen(false)
                            setEditingProduct(null)
                        } else {
                            setToast({ message: 'No se pudo actualizar el producto.', type: 'error' })
                        }
                    } catch {
                        setToast({ message: 'Error al actualizar el producto.', type: 'error' })
                    } finally {
                        setSavingProductId(null)
                    }
                }}
            />

            <ConfirmModal
                isOpen={Boolean(productPendingDelete)}
                title="Eliminar producto"
                description={productPendingDelete ? `¿Eliminar "${productPendingDelete.name}"? Esta acción no se puede deshacer.` : ''}
                confirmText="Eliminar"
                cancelText="Cancelar"
                isLoading={productPendingDelete ? deletingIds.includes(String(productPendingDelete.id)) : false}
                onCancel={() => setProductPendingDelete(null)}
                onConfirm={() => void handleConfirmDelete()}
            />

            {toast ? <ToastMessage message={toast.message} type={toast.type} onClose={() => setToast(null)} /> : null}
        </div>
    )
}
