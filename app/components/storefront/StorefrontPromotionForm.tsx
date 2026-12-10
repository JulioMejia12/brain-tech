"use client"
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import type { StorefrontConfig } from '@/app/lib/storefrontConfig'

export default function StorefrontPromotionForm({ store }: { store: StorefrontConfig }) {
    const router = useRouter()
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [specialPrice, setSpecialPrice] = useState('')
    const [orientation, setOrientation] = useState<'HORIZONTAL' | 'VERTICAL'>('HORIZONTAL')
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const f = e.target.files?.[0] || null
        setImageFile(f)
        if (f) setPreview(URL.createObjectURL(f))
        else setPreview(null)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        if (!imageFile) { setError('La imagen es obligatoria'); return }
        setLoading(true)
        try {
            const fd = new FormData()
            fd.append('name', name)
            fd.append('description', description)
            fd.append('specialPrice', specialPrice)
            fd.append('orientation', orientation)
            fd.append('negocioId', String(store.negocioId))
            if (imageFile) fd.append('imageFile', imageFile)

            const res = await fetch('/api/promotions', { method: 'POST', body: fd })
            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || res.statusText || 'Error')
            }
            router.push(store.storeBasePath)
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : String(err))
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 text-gray-900 shadow-lg">
            <div>
                <label className="block text-sm font-semibold text-gray-900">Nombre (opcional)</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-500 shadow-sm" />
            </div>
            <div>
                <label className="block text-sm font-semibold text-gray-900">Descripción (opcional)</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-500 shadow-sm" />
            </div>
            <div>
                <label className="block text-sm font-semibold text-gray-900">Precio especial (opcional)</label>
                <div className="mt-1 flex items-center rounded border border-gray-300 shadow-sm">
                    <span className="px-3 text-sm font-semibold text-gray-900">$</span>
                    <input value={specialPrice} onChange={(e) => setSpecialPrice(e.target.value.replace(/^\$/, '').trim())} className="w-full border-0 bg-white px-0 py-2 text-gray-900 placeholder:text-gray-500 shadow-sm outline-none" inputMode="decimal" />
                </div>
            </div>
            <div>
                <label className="block text-sm font-semibold text-gray-900">Orientación</label>
                <select value={orientation} onChange={(e) => setOrientation(e.target.value as 'HORIZONTAL' | 'VERTICAL')} className="mt-1 block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm">
                    <option value="HORIZONTAL">Horizontal</option>
                    <option value="VERTICAL">Vertical</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-semibold text-gray-900">Imagen *</label>
                <input type="file" accept="image/*" onChange={onFileChange} className="mt-1 block w-full text-sm text-gray-900 file:mr-3 file:rounded file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-900" required />
                {preview && <div className="mt-2 relative w-48 h-32"><Image src={preview} alt="preview" fill className="object-cover rounded" /></div>}
            </div>
            {error && <div className="text-sm text-red-600">{error}</div>}
            <div className="flex items-center gap-3">
                <button type="submit" disabled={loading} className="px-4 py-2 rounded text-white" style={{ background: store.theme.brand }}>{loading ? 'Guardando...' : 'Crear promoción'}</button>
                <button type="button" onClick={() => router.push(store.storeBasePath)} className="rounded border border-gray-300 bg-white px-4 py-2 text-gray-900">Cancelar</button>
            </div>
        </form>
    )
}
