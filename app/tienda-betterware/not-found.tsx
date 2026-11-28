import Link from 'next/link'
import { betterwareTheme } from '../lib/storeTheme'
import { betterwareStoreConfig } from './storeConfig'

export default function BetterwareNotFound() {
    const t = betterwareTheme
    const store = betterwareStoreConfig

    return (
        <div className="flex min-h-screen items-center justify-center px-6" style={{ backgroundColor: t.pageBg, color: t.text }}>
            <div className="w-full max-w-md rounded-3xl border p-8 text-center" style={{ backgroundColor: t.cardBg, borderColor: t.border }}>
                <h2 className="text-xl font-bold">Producto no encontrado</h2>
                <p className="mt-2 text-sm" style={{ color: t.mutedText }}>
                    El producto que buscas no existe o ya no está disponible.
                </p>
                <Link
                    href={store.storeBasePath}
                    className="mt-6 inline-flex rounded-full px-5 py-2.5 text-sm font-semibold transition hover:brightness-95"
                    style={{ backgroundColor: t.brand, color: t.onBrand }}
                >
                    Volver a la tienda
                </Link>
            </div>
        </div>
    )
}
