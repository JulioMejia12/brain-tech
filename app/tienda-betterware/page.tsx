import { Suspense } from 'react'
import type { Metadata } from 'next'
import ProductsLoading from '../components/ui/ProductsLoading'
import { getBetterwareStoreConfig } from './storeConfig'
import { getBetterwareProducts } from './services/products'
import BetterwareClientPage from './betterwareClientPage'

const store = getBetterwareStoreConfig()
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://brain-tech-kappa.vercel.app'

export const metadata: Metadata = {
    title: store.name,
    description: `Explora productos de ${store.name}. Compra fácil por WhatsApp.`,
    alternates: {
        canonical: `${siteUrl}${store.storeBasePath}`,
    },
    openGraph: {
        type: 'website',
        locale: 'es_MX',
        url: `${siteUrl}${store.storeBasePath}`,
        siteName: store.name,
        title: store.name,
        description: `Explora productos de ${store.name}. Compra fácil por WhatsApp.`,
    },
    twitter: {
        card: 'summary_large_image',
        title: store.name,
        description: `Explora productos de ${store.name}. Compra fácil por WhatsApp.`,
    },
}

async function BetterwareCatalog() {
    const store = getBetterwareStoreConfig()
    const products = await getBetterwareProducts()
    return <BetterwareClientPage products={products} store={store} />
}

export default function BetterwarePage() {
    return (
        <Suspense fallback={<ProductsLoading />}>
            <BetterwareCatalog />
        </Suspense>
    )
}
