import { Suspense } from 'react'
import type { Metadata } from 'next'
import ProductsLoading from '../components/ui/ProductsLoading'
import { getBazarcitoStoreConfig } from './storeConfig'
import { getBazarcitoProducts } from './services/products'
import BazarcitoClientPage from './bazarcitoClientPage'

const store = getBazarcitoStoreConfig()
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.localhub.online'

export const metadata: Metadata = {
    title: store.name,
    description: `Explora productos de ${store.name}. Compra fácil por WhatsApp.`,
    alternates: { canonical: `${siteUrl}${store.storeBasePath}` },
    openGraph: { type: 'website', locale: 'es_MX', url: `${siteUrl}${store.storeBasePath}`, siteName: store.name, title: store.name, description: `Explora productos de ${store.name}. Compra fácil por WhatsApp.` },
    twitter: { card: 'summary_large_image', title: store.name, description: `Explora productos de ${store.name}. Compra fácil por WhatsApp.` },
}

async function BazarcitoCatalog() {
    const products = await getBazarcitoProducts()
    return <BazarcitoClientPage products={products} store={store} />
}

export default function BazarcitoPage() {
    return (
        <Suspense fallback={<ProductsLoading />}>
            <BazarcitoCatalog />
        </Suspense>
    )
}
