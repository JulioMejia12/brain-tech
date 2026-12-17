import StorefrontPromotionForm from '@/app/components/storefront/StorefrontPromotionForm'
import { marronStoreConfig } from '../../storeConfig'

export default function NewMarronPromotionPage() {
    return (
        <div style={{ background: marronStoreConfig.theme.pageBg }} className="min-h-screen">
            <main className="max-w-4xl mx-auto p-6">
                <h1 className="text-2xl font-semibold mb-4" style={{ color: marronStoreConfig.theme.text }}>Nueva promoción — {marronStoreConfig.name}</h1>
                <StorefrontPromotionForm store={marronStoreConfig} />
            </main>
        </div>
    )
}
