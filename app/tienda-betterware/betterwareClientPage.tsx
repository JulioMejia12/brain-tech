'use client'

import type { Product } from '@/app/lib/products/types'
import type { StorefrontConfig } from '@/app/lib/storefrontConfig'
import StorefrontClientPage from '@/app/components/storefront/StorefrontClientPage'

export default function BetterwareClientPage({ products, store }: { products: Product[]; store: StorefrontConfig }) {
    return <StorefrontClientPage products={products} store={store} />
}
