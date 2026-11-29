import React from 'react'
import PromotionForm from '../PromotionForm'
import { betterwareStoreConfig } from '../../storeConfig'

export default function NewBetterwarePromotionPage() {
    const bg = betterwareStoreConfig.theme.pageBg
    const headingColor = betterwareStoreConfig.theme.text
    return (
        <div style={{ background: bg }} className="min-h-screen">
            <main className="max-w-4xl mx-auto p-6">
                <h1 className="text-2xl font-semibold mb-4" style={{ color: headingColor }}>Nueva promoción — Tienda Betterware</h1>
                <PromotionForm />
            </main>
        </div>
    )
}
