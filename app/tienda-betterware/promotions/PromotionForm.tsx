'use client'
import type { StorefrontConfig } from '@/app/lib/storefrontConfig'
import StorefrontPromotionForm from '@/app/components/storefront/StorefrontPromotionForm'
import { betterwareStoreConfig } from '../storeConfig'

export default function PromotionForm({ store = betterwareStoreConfig }: { store?: StorefrontConfig }) {
    return <StorefrontPromotionForm store={store} />
}
