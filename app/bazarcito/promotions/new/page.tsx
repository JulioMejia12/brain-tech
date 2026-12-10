import StorefrontPromotionForm from '@/app/components/storefront/StorefrontPromotionForm'
import { bazarcitoStoreConfig } from '../../storeConfig'

export default function NewBazarcitoPromotionPage() {
    return (
        <div style={{ background: bazarcitoStoreConfig.theme.pageBg }} className="min-h-screen">
            <main className="max-w-4xl mx-auto p-6">
                <h1 className="text-2xl font-semibold mb-4" style={{ color: bazarcitoStoreConfig.theme.text }}>Nueva promoción — {bazarcitoStoreConfig.name}</h1>
                <StorefrontPromotionForm store={bazarcitoStoreConfig} />
            </main>
        </div>
    )
}
