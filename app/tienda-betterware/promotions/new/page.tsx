import StorefrontPromotionForm from '@/app/components/storefront/StorefrontPromotionForm'
import { betterwareStoreConfig } from '../../storeConfig'

export default function NewBetterwarePromotionPage() {
    return (
        <div style={{ background: betterwareStoreConfig.theme.pageBg }} className="min-h-screen">
            <main className="max-w-4xl mx-auto p-6">
                <h1 className="text-2xl font-semibold mb-4" style={{ color: betterwareStoreConfig.theme.text }}>Nueva promoción — {betterwareStoreConfig.name}</h1>
                <StorefrontPromotionForm store={betterwareStoreConfig} />
            </main>
        </div>
    )
}
