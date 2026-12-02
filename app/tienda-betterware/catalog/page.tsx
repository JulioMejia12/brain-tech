"use client"

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FiArrowLeft, FiExternalLink, FiTrash2, FiUploadCloud } from 'react-icons/fi'
import ConfirmModal from '@/app/components/ui/ConfirmModal'
import { betterwareStoreConfig } from '../storeConfig'

type CatalogItem = {
    id: number
    name: string
    categoria?: string | null
    image: string
    createdAt: string
}

const BETTERWARE_NEGOCIO_ID = process.env.NEXT_PUBLIC_BETTERWARE_NEGOCIO_ID || '4'

export default function BetterwareCatalogPage() {
    const router = useRouter()
    const [name, setName] = useState('')
    const [categoria, setCategoria] = useState('')
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [catalogs, setCatalogs] = useState<CatalogItem[]>([])
    const [loading, setLoading] = useState(false)
    const [listLoading, setListLoading] = useState(true)
    const [deletingId, setDeletingId] = useState<number | null>(null)
    const [catalogToDelete, setCatalogToDelete] = useState<CatalogItem | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [message, setMessage] = useState<string | null>(null)
    const [hasAccess, setHasAccess] = useState<boolean | null>(null)

    useEffect(() => {
        let mounted = true
        async function load() {
            try {
                const raw = localStorage.getItem('authUser')
                if (!raw) { router.replace('/auth/login?next=/tienda-betterware/catalog'); return }
                const user = JSON.parse(raw)
                const isAdmin = String(user?.role?.name || '').toLowerCase() === 'admin'
                if (!isAdmin) { router.replace('/tienda-betterware'); return }
                if (mounted) setHasAccess(true)
            } catch {
                router.replace('/auth/login?next=/tienda-betterware/catalog')
            }
        }
        void load()
        return () => { mounted = false }
    }, [router])

    useEffect(() => {
        if (hasAccess) void fetchCatalogs()
    }, [hasAccess])

    async function fetchCatalogs() {
        setListLoading(true)
        try {
            const res = await fetch(`/api/catalog?negocioId=${encodeURIComponent(BETTERWARE_NEGOCIO_ID)}`, { cache: 'no-store' })
            const body = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(body?.error || 'No se pudieron cargar los catálogos')
            setCatalogs(Array.isArray(body?.data) ? body.data : [])
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Error cargando catálogos')
        } finally {
            setListLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        setMessage(null)
        if (!name.trim()) return setError('El nombre es obligatorio')
        if (!categoria.trim()) return setError('La empresa es obligatoria')

        setLoading(true)
        try {
            const formData = new FormData()
            formData.append('name', name.trim())
            formData.append('categoria', categoria.trim())
            formData.append('negocioId', BETTERWARE_NEGOCIO_ID)
            if (imageFile) formData.append('file', imageFile)
            const res = await fetch('/api/catalog', { method: 'POST', body: formData })
            const body = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(body?.error || 'No se pudo subir el catálogo')
            setMessage('Catálogo subido correctamente')
            setName(''); setCategoria(''); setImageFile(null)
            await fetchCatalogs()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Error subiendo catálogo')
        } finally {
            setLoading(false)
        }
    }

    async function handleDelete(id: number) {
        setDeletingId(id); setError(null); setMessage(null)
        try {
            const res = await fetch(`/api/catalog/${id}?negocioId=${encodeURIComponent(BETTERWARE_NEGOCIO_ID)}`, { method: 'DELETE' })
            const body = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(body?.error || 'No se pudo eliminar el catálogo')
            setCatalogs((current) => current.filter((item) => item.id !== id))
            setMessage('Catálogo eliminado correctamente')
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Error eliminando catálogo')
        } finally {
            setDeletingId(null); setCatalogToDelete(null)
        }
    }

    const bg = betterwareStoreConfig.theme.pageBg
    const headingColor = betterwareStoreConfig.theme.text
    const primary = betterwareStoreConfig.theme.brand

    if (hasAccess === null) return <div className="min-h-screen flex items-center justify-center" style={{ background: bg }}><p>Cargando...</p></div>

    return (
        <main style={{ background: bg }} className="min-h-screen max-w-5xl mx-auto p-6">
            <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                    <Link href="/tienda-betterware" className="inline-flex items-center gap-2 text-sm font-medium" style={{ color: headingColor }}><FiArrowLeft /> Volver a la tienda</Link>
                    <h1 className="mt-3 text-3xl font-bold" style={{ color: headingColor }}>Catálogos Betterware</h1>
                </div>
            </div>
            <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
                <section className="rounded-2xl bg-white p-6 shadow-lg border border-gray-200">
                    <h2 className="mb-4 text-xl font-semibold text-gray-900">Subir catálogo</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div><label className="mb-2 block text-sm font-semibold text-gray-900">Nombre</label><input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500" required /></div>
                        <div><label className="mb-2 block text-sm font-semibold text-gray-900">Empresa</label><input value={categoria} onChange={(e) => setCategoria(e.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500" required /></div>
                        <div><label className="mb-2 block text-sm font-semibold text-gray-900">Archivo (opcional, PDF o imagen)</label><input type="file" accept="application/pdf,image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="block w-full text-sm text-gray-900 file:mr-3 file:rounded file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-900" /></div>
                        {error && <p className="text-sm text-red-600">{error}</p>}
                        {message && <p className="text-sm text-green-600">{message}</p>}
                        <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-white disabled:opacity-60" style={{ background: primary }}><FiUploadCloud />{loading ? 'Subiendo...' : 'Subir catálogo'}</button>
                    </form>
                </section>
                <section className="rounded-2xl bg-white p-6 shadow-lg border border-gray-200">
                    <h2 className="mb-4 text-xl font-semibold text-gray-900">Catálogos existentes</h2>
                    {listLoading ? <p className="text-sm text-gray-500">Cargando...</p> : catalogs.length === 0 ? <p className="text-sm text-gray-500">No hay catálogos.</p> : (
                        <div className="space-y-3">
                            {catalogs.map((item) => (
                                <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 p-4">
                                    <div className="min-w-0">
                                        <p className="font-medium truncate">{item.name}</p>
                                        <p className="text-xs text-gray-500 truncate">{item.categoria || 'Sin categoría'}</p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <a href={item.image} target="_blank" rel="noreferrer" className="p-2 rounded border" aria-label="Abrir"><FiExternalLink /></a>
                                        <button type="button" onClick={() => setCatalogToDelete(item)} className="p-2 rounded border text-red-600" aria-label="Eliminar"><FiTrash2 /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
            <ConfirmModal
                isOpen={!!catalogToDelete}
                title="Eliminar catálogo"
                description={catalogToDelete ? `¿Eliminar "${catalogToDelete.name}"?` : ''}
                confirmText="Eliminar"
                isLoading={deletingId !== null}
                onCancel={() => setCatalogToDelete(null)}
                onConfirm={() => { if (catalogToDelete) void handleDelete(catalogToDelete.id) }}
            />
        </main>
    )
}
