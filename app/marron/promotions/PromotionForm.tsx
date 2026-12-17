'use client'
import type { StorefrontConfig } from '@/app/lib/storefrontConfig'
import StorefrontPromotionForm from '@/app/components/storefront/StorefrontPromotionForm'
import { marronStoreConfig } from '../storeConfig'

export default function PromotionForm({ store = marronStoreConfig }: { store?: StorefrontConfig }) {
    return <StorefrontPromotionForm store={store} />
}
