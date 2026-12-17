import { Suspense } from 'react'
import type { Metadata } from 'next'
import ProductsLoading from '../components/ui/ProductsLoading'
import { getMarronStoreConfig } from './storeConfig'
import { getMarronProducts } from './services/products'
import MarronClientPage from './MarronClientPage'

const store = getMarronStoreConfig()
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.localhub.online'

export const metadata: Metadata = {
    title: store.name,
    description: `Explora productos de ${store.name}. Compra fácil por WhatsApp.`,
    alternates: { canonical: `${siteUrl}${store.storeBasePath}` },
    openGraph: { type: 'website', locale: 'es_MX', url: `${siteUrl}${store.storeBasePath}`, siteName: store.name, title: store.name, description: `Explora productos de ${store.name}. Compra fácil por WhatsApp.` },
    twitter: { card: 'summary_large_image', title: store.name, description: `Explora productos de ${store.name}. Compra fácil por WhatsApp.` },
}

async function MarronCatalog() {
    const products = await getMarronProducts()
    return <MarronClientPage products={products} store={store} />
}

export default function MarronPage() {
    return (
        <Suspense fallback={<ProductsLoading />}>
            <MarronCatalog />
        </Suspense>
    )
}
