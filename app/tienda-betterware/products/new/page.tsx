"use client"
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { FiPlus, FiX } from 'react-icons/fi'
import { betterwareStoreConfig } from '../../storeConfig'

const PRODUCT_DESCRIPTION_MAX_LENGTH = 400
const BETTERWARE_NEGOCIO_ID = process.env.NEXT_PUBLIC_BETTERWARE_NEGOCIO_ID || '4'

export default function NewBetterwareProductPage() {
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
        if (!imageFile) {
            setPreviewUrl(null)
            return
        }
        const url = URL.createObjectURL(imageFile)
        setPreviewUrl(url)
        return () => URL.revokeObjectURL(url)
    }, [imageFile])

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        setLoading(true)

        try {
            if (!imageFile) {
                setError('Debes subir un archivo de imagen')
                return
            }
            if (description.length > PRODUCT_DESCRIPTION_MAX_LENGTH) {
                setError(`La descripción es muy larga. Máximo ${PRODUCT_DESCRIPTION_MAX_LENGTH} caracteres.`)
                return
            }

            const filteredDetails = details.filter((d) => d.label.trim() !== '' || d.value.trim() !== '')
            const fd = new FormData()
            fd.append('title', title)
            fd.append('description', description)
            fd.append('price', String(price))
            if (promotionPrice !== '') fd.append('promotionPrice', promotionPrice)
            fd.append('stock', String(stock))
            fd.append('negocioId', BETTERWARE_NEGOCIO_ID)
            fd.append('category', category.trim())
            fd.append('details', JSON.stringify(filteredDetails))
            fd.append('imageFile', imageFile)

            const res = await fetch('/api/products', { method: 'POST', body: fd })
            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || res.statusText || 'Request failed')
            }
            router.push('/tienda-betterware')
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : String(err))
        } finally {
            setLoading(false)
        }
    }

    const addDetail = () => setDetails((d) => [...d, { label: '', value: '' }])
    const updateDetail = (idx: number, key: 'label' | 'value', val: string) => {
        setDetails((prev) => {
            const next = prev.slice()
            next[idx] = { ...next[idx], [key]: val }
            return next
        })
    }
    const removeDetail = (idx: number) => setDetails((prev) => prev.filter((_, i) => i !== idx))

    const { theme } = betterwareStoreConfig
    const bg = theme.pageBg
    const primary = theme.brand
    const headingColor = theme.text

    return (
        <main style={{ background: bg }} className="min-h-screen max-w-4xl mx-auto p-6">
            <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-8">
                <h1 className="text-2xl font-semibold mb-6" style={{ color: headingColor }}>Nuevo producto — Tienda Betterware</h1>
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
                        <input className="w-full p-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-900" value={category} onChange={(e) => setCategory(e.target.value)} required />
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
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-semibold text-gray-900">Detalles</label>
                            <button type="button" onClick={addDetail} className="inline-flex items-center gap-1 text-sm px-2 py-1 rounded border"><FiPlus />Agregar</button>
                        </div>
                        <div className="space-y-2">
                            {details.map((d, idx) => (
                                <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                                    <input className="sm:col-span-2 rounded border border-gray-300 bg-white p-2 text-sm text-gray-900 placeholder:text-gray-500" placeholder="Etiqueta" value={d.label} onChange={(e) => updateDetail(idx, 'label', e.target.value)} />
                                    <input className="sm:col-span-2 rounded border border-gray-300 bg-white p-2 text-sm text-gray-900 placeholder:text-gray-500" placeholder="Valor" value={d.value} onChange={(e) => updateDetail(idx, 'value', e.target.value)} />
                                    <button type="button" onClick={() => removeDetail(idx)} className="inline-flex items-center justify-center rounded border text-sm"><FiX /></button>
                                </div>
                            ))}
                        </div>
                    </div>
                    {error && <div className="sm:col-span-2 text-sm text-red-600">{error}</div>}
                    <div className="sm:col-span-2 flex gap-3">
                        <button type="submit" disabled={loading} className="px-4 py-2 rounded text-white disabled:opacity-60" style={{ background: primary }}>{loading ? 'Guardando...' : 'Crear producto'}</button>
                        <button type="button" onClick={() => router.push('/tienda-betterware')} className="rounded border border-gray-300 bg-white px-4 py-2 text-gray-900">Cancelar</button>
                    </div>
                </form>
            </div>
        </main>
    )
}
