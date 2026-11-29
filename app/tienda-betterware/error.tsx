'use client'

import { useEffect } from 'react'
import { betterwareTheme, pinkTheme } from '../lib/storeTheme'

export default function BetterwareError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error(error)
    }, [error])

    const t = pinkTheme

    return (
        <div className="flex min-h-screen items-center justify-center px-6" style={{ backgroundColor: t.pageBg, color: t.text }}>
            <div className="w-full max-w-md rounded-3xl border p-8 text-center" style={{ backgroundColor: t.cardBg, borderColor: t.border }}>
                <h2 className="text-xl font-bold">No pudimos cargar la tienda</h2>
                <p className="mt-2 text-sm" style={{ color: t.mutedText }}>
                    Ocurrió un error al cargar el contenido. Intenta nuevamente.
                </p>
                <button
                    type="button"
                    onClick={reset}
                    className="mt-6 rounded-full px-5 py-2.5 text-sm font-semibold transition hover:brightness-95"
                    style={{ backgroundColor: t.brand, color: t.onBrand }}
                >
                    Reintentar
                </button>
            </div>
        </div>
    )
}
