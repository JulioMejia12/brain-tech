"use client"
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { FiPlus, FiX } from 'react-icons/fi'
import type { StorefrontConfig } from '@/app/lib/storefrontConfig'

const PRODUCT_DESCRIPTION_MAX_LENGTH = 400

export default function StorefrontProductNewForm({ store }: { store: StorefrontConfig }) {
    const router = useRouter()
    const [title, setTitle] = useState('')
    const [price, setPrice] = useState<number | ''>('')
    const [promotionPrice, setPromotionPrice] = useState<string>('')
    const [stock, setStock] = useState<number | ''>('')
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [category, setCategory] = useState('')
    const [description, setDescription] = useState('')
    const [details, setDetails] = useState<{ label: string; value: string }[]>([{ label: '', value: '' }])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!imageFile) { setPreviewUrl(null); return }
        const url = URL.createObjectURL(imageFile)
        setPreviewUrl(url)
        return () => URL.revokeObjectURL(url)
    }, [imageFile])

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        setLoading(true)
        try {
            if (!imageFile) { setError('Debes subir un archivo de imagen'); return }
            if (description.length > PRODUCT_DESCRIPTION_MAX_LENGTH) { setError(`La descripción es muy larga. Máximo ${PRODUCT_DESCRIPTION_MAX_LENGTH} caracteres.`); return }

            const filteredDetails = details.filter((d) => d.label.trim() !== '' || d.value.trim() !== '')
            const fd = new FormData()
            fd.append('title', title)
            fd.append('description', description)
            fd.append('price', String(price))
            if (promotionPrice !== '') fd.append('promotionPrice', promotionPrice)
            fd.append('stock', String(stock))
            fd.append('negocioId', String(store.negocioId))
            fd.append('category', category.trim())
            fd.append('details', JSON.stringify(filteredDetails))
            fd.append('imageFile', imageFile)

            const res = await fetch('/api/products', { method: 'POST', body: fd })
            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || res.statusText || 'Request failed')
            }
            router.push(store.storeBasePath)
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : String(err))
        } finally {
            setLoading(false)
        }
    }

    const addDetail = () => setDetails((d) => [...d, { label: '', value: '' }])
    const updateDetail = (idx: number, key: 'label' | 'value', val: string) => {
        setDetails((prev) => { const next = prev.slice(); next[idx] = { ...next[idx], [key]: val }; return next })
    }
    const removeDetail = (idx: number) => setDetails((prev) => prev.filter((_, i) => i !== idx))

    const { theme } = store

    return (
        <main style={{ background: theme.pageBg }} className="min-h-screen max-w-4xl mx-auto p-6">
            <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-8">
                <h1 className="text-2xl font-semibold mb-6" style={{ color: theme.text }}>Nuevo producto — {store.name}</h1>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Título</label>
                        <input className="w-full p-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-900" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Precio</label>
                        <input type="number" step="0.01" className="w-full p-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-900" value={price} onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))} required />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Precio promoción (opcional)</label>
                        <input type="number" step="0.01" className="w-full p-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-900" value={promotionPrice} onChange={(e) => setPromotionPrice(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Piezas / Stock</label>
                        <input type="number" className="w-full p-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-900" value={stock} onChange={(e) => setStock(e.target.value === '' ? '' : Number(e.target.value))} required />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Categoría</label>
                        <input className="w-full p-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-900" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="ej. cocina" required />
                    </div>
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Descripción</label>
                        <textarea className="w-full p-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-900" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={PRODUCT_DESCRIPTION_MAX_LENGTH} required />
                        <div className="text-xs text-gray-500 mt-1">{description.length}/{PRODUCT_DESCRIPTION_MAX_LENGTH}</div>
                    </div>
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Imagen</label>
                        <input type="file" accept="image/*" className="block w-full text-sm text-gray-900" onChange={(e) => setImageFile(e.target.files?.[0] || null)} required />
                        {previewUrl && <div className="mt-3 relative w-40 h-40"><Image src={previewUrl} alt="Vista previa" fill unoptimized className="object-cover rounded-lg" /></div>}
                    </div>
                    <div className="sm:col-span-2">
                        <div className="flex items-center justify-between gap-3 mb-2">
                            <label className="block text-sm font-semibold text-gray-900">Detalles</label>
                            <span className="text-xs text-gray-500">{details.length} {details.length === 1 ? 'detalle' : 'detalles'}</span>
                        </div>
                        <div className="space-y-3">
                            {details.map((d, idx) => (
                                <div key={idx} className="rounded-xl border border-gray-200 bg-gray-50/70 p-3 shadow-sm">
                                    <div className="mb-3 flex items-center justify-between">
                                        <div className="inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-semibold" style={{ background: theme.brand + '22', color: theme.brand }}>#{idx + 1}</div>
                                        <button type="button" onClick={() => removeDetail(idx)} aria-label={`Eliminar detalle ${idx + 1}`} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-red-500 transition hover:bg-red-50 hover:text-red-600">
                                            <FiX className="h-5 w-5" />
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <label className="block">
                                            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">Etiqueta</span>
                                            <input className="w-full rounded-lg border border-gray-200 bg-white text-sm text-gray-900 px-3 py-2 focus:outline-none" placeholder="Ej. Material" value={d.label} onChange={(e) => updateDetail(idx, 'label', e.target.value)} />
                                        </label>
                                        <label className="block">
                                            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">Valor</span>
                                            <input className="w-full rounded-lg border border-gray-200 bg-white text-sm text-gray-900 px-3 py-2 focus:outline-none" placeholder="Ej. Acero inoxidable" value={d.value} onChange={(e) => updateDetail(idx, 'value', e.target.value)} />
                                        </label>
                                    </div>
                                </div>
                            ))}
                            <div>
                                <button type="button" onClick={addDetail} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition" style={{ borderColor: theme.brand, background: theme.brand + '15', color: theme.brand }}>
                                    <FiPlus className="h-4 w-4" />
                                    Agregar detalle
                                </button>
                            </div>
                        </div>
                    </div>
                    {error && <div className="sm:col-span-2 text-sm text-red-600">{error}</div>}
                    <div className="sm:col-span-2 flex gap-3">
                        <button type="submit" disabled={loading} className="px-4 py-2 rounded text-white disabled:opacity-60" style={{ background: theme.brand }}>{loading ? 'Guardando...' : 'Crear producto'}</button>
                        <button type="button" onClick={() => router.push(store.storeBasePath)} className="rounded border border-gray-300 bg-white px-4 py-2 text-gray-900">Cancelar</button>
                    </div>
                </form>
            </div>
        </main>
    )
}
