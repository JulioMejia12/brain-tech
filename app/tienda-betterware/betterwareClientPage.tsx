'use client'

import type { CSSProperties } from 'react'
import { FaWhatsapp } from 'react-icons/fa'
import { FiHome, FiMenu, FiPhone, FiStar } from 'react-icons/fi'
import type { Product } from '../lib/products'
import ProductGridLayout from '../components/catalog/ProductGridLayout'
import ProductFilters from '../components/catalog/ProductFilters'
import PromotionsSection from '../components/catalog/PromotionsSection'
import BetterwareNavBar from './BetterwareNavBar'
import BetterwareFooter from './BetterwareFooter'
import BetterwareProductCard from './BetterwareProductCard'
import MobileMenu from '../components/layout/MobileMenu'
import type { BetterwareStoreConfig } from './storeConfig'
import { useProductCatalog } from './useProductCatalog'

type Props = {
    products: Product[]
    store: BetterwareStoreConfig
}

export default function BetterwareClientPage({ products, store }: Props) {
    const theme = store.theme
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

    const whatsappDigits = store.phone.replace(/\D/g, '')
    const whatsappHref = whatsappDigits
        ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hola, me interesan los productos de ${store.name}.`)}`
        : null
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
                        <BetterwareProductCard
                            product={product}
                            whatsappDigits={whatsappDigits}
                            theme={theme}
                            storeBasePath={store.storeBasePath}
                            storeName={store.name}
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
                    icon={<span className="rounded-full bg-[#25D366] p-1 text-white"><FiPhone className="h-4 w-4" /></span>}
                    href={whatsappHref ?? undefined}
                    external
                />
            </MobileMenu.Root>
        </div>
    )
}
