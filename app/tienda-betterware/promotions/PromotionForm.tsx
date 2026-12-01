"use client"
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { betterwareStoreConfig } from '../storeConfig'

const BETTERWARE_NEGOCIO_ID = process.env.NEXT_PUBLIC_BETTERWARE_NEGOCIO_ID || '4'

export default function PromotionForm() {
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
        if (!imageFile) {
            setError('La imagen es obligatoria')
            return
        }
        setLoading(true)
        try {
            const fd = new FormData()
            fd.append('name', name)
            fd.append('description', description)
            fd.append('specialPrice', specialPrice)
            fd.append('orientation', orientation)
            fd.append('negocioId', BETTERWARE_NEGOCIO_ID)
            if (imageFile) fd.append('imageFile', imageFile)

            const res = await fetch('/api/promotions', { method: 'POST', body: fd })
            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || res.statusText || 'Error')
            }
            router.push('/tienda-betterware')
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : String(err))
        } finally {
            setLoading(false)
        }
    }

    const primary = betterwareStoreConfig.theme.brand
    return (
        <form onSubmit={handleSubmit} className="space-y-4 bg-white border border-gray-200 rounded-2xl p-6 shadow-lg">
            <div>
                <label className="block text-sm font-medium text-gray-700">Nombre (opcional)</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full rounded border-gray-300 px-3 py-2 shadow-sm" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Descripción (opcional)</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 block w-full rounded border-gray-300 px-3 py-2 shadow-sm" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Precio especial (opcional)</label>
                <div className="mt-1 flex items-center rounded border border-gray-300 shadow-sm">
                    <span className="px-3 text-sm text-gray-700">$</span>
                    <input value={specialPrice} onChange={(e) => setSpecialPrice(e.target.value.replace(/^\$/, '').trim())} className="w-full border-0 px-0 py-2 shadow-sm outline-none" inputMode="decimal" />
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Orientación</label>
                <select value={orientation} onChange={(e) => setOrientation(e.target.value as 'HORIZONTAL' | 'VERTICAL')} className="mt-1 block w-full rounded border-gray-300 px-3 py-2 shadow-sm">
                    <option value="HORIZONTAL">Horizontal</option>
                    <option value="VERTICAL">Vertical</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Imagen *</label>
                <input type="file" accept="image/*" onChange={onFileChange} className="mt-1 block w-full" required />
                {preview && <div className="mt-2 relative w-48 h-32"><Image src={preview} alt="preview" fill className="object-cover rounded" /></div>}
            </div>
            {error && <div className="text-sm text-red-600">{error}</div>}
            <div className="flex items-center gap-3">
                <button type="submit" disabled={loading} className="px-4 py-2 rounded text-white" style={{ background: primary }}>{loading ? 'Guardando...' : 'Crear promoción'}</button>
                <button type="button" onClick={() => router.push('/tienda-betterware')} className="px-4 py-2 rounded border">Cancelar</button>
            </div>
        </form>
    )
}
