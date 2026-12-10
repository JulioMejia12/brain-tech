"use client"

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FiArrowLeft, FiExternalLink, FiTrash2, FiUploadCloud } from 'react-icons/fi'
import ConfirmModal from '@/app/components/ui/ConfirmModal'
import type { StorefrontConfig } from '@/app/lib/storefrontConfig'

type CatalogItem = { id: number; name: string; categoria?: string | null; image: string; createdAt: string }

export default function StorefrontCatalogAdmin({ store }: { store: StorefrontConfig }) {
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
                if (!raw) { router.replace(`/auth/login?next=${encodeURIComponent(`${store.storeBasePath}/catalog`)}`); return }
                const user = JSON.parse(raw)
                const isAdmin = String(user?.role?.name || '').toLowerCase() === 'admin'
                if (!isAdmin) { router.replace(store.storeBasePath); return }
                if (mounted) setHasAccess(true)
            } catch {
                router.replace(`/auth/login?next=${encodeURIComponent(`${store.storeBasePath}/catalog`)}`)
            }
        }
        void load()
        return () => { mounted = false }
    }, [router, store.storeBasePath])

    useEffect(() => { if (hasAccess) void fetchCatalogs() }, [hasAccess])

    async function fetchCatalogs() {
        setListLoading(true)
        try {
            const res = await fetch(`/api/catalog?negocioId=${encodeURIComponent(store.negocioId)}`, { cache: 'no-store' })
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
        setError(null); setMessage(null)
        if (!name.trim()) return setError('El nombre es obligatorio')
        if (!categoria.trim()) return setError('La empresa es obligatoria')
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append('name', name.trim())
            formData.append('categoria', categoria.trim())
            formData.append('negocioId', String(store.negocioId))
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
            const res = await fetch(`/api/catalog/${id}?negocioId=${encodeURIComponent(store.negocioId)}`, { method: 'DELETE' })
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

    const bg = store.theme.pageBg
    const headingColor = store.theme.text
    const primary = store.theme.brand

    if (hasAccess === null) return <div className="min-h-screen flex items-center justify-center" style={{ background: bg }}><p>Cargando...</p></div>

    return (
        <main style={{ background: bg }} className="min-h-screen max-w-5xl mx-auto p-6">
            <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                    <Link href={store.storeBasePath} className="inline-flex items-center gap-2 text-sm font-medium" style={{ color: headingColor }}><FiArrowLeft /> Volver a la tienda</Link>
                    <h1 className="mt-3 text-3xl font-bold" style={{ color: headingColor }}>Catálogos {store.name}</h1>
                    <p className="mt-2 text-sm text-gray-600">Sube aquí las imágenes o PDFs de catálogos.</p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
                <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h2 className="text-xl font-semibold text-gray-900">Subir catálogo</h2>
                    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-900">Nombre</label>
                            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900" placeholder="Ej. Catálogo campaña marzo" required />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-900">Empresa</label>
                            <input value={categoria} onChange={(e) => setCategoria(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900" placeholder="Ej. Betterware" required />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-900">Archivo (imagen o PDF)</label>
                            <input type="file" accept="image/*,application/pdf" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="block w-full text-sm text-gray-900" />
                        </div>
                        {error && <div className="text-sm text-red-600">{error}</div>}
                        {message && <div className="text-sm text-green-700">{message}</div>}
                        <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60" style={{ background: primary }}>
                            <FiUploadCloud />{loading ? 'Subiendo...' : 'Subir catálogo'}
                        </button>
                    </form>
                </section>

                <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="text-xl font-semibold text-gray-900">Catálogos cargados</h2>
                        <span className="text-sm text-gray-500">{catalogs.length} archivo(s)</span>
                    </div>
                    {listLoading ? <p className="mt-6 text-sm text-gray-500">Cargando catálogos...</p> : catalogs.length === 0 ? <p className="mt-6 text-sm text-gray-500">Aún no hay catálogos cargados.</p> : (
                        <div className="mt-5 space-y-3">
                            {catalogs.map((catalog) => (
                                <div key={catalog.id} className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-gray-900">{catalog.name}</p>
                                        {catalog.categoria && <p className="mt-1 text-xs font-medium text-gray-500">{catalog.categoria}</p>}
                                        <p className="mt-1 text-xs text-gray-500">Subido el {new Date(catalog.createdAt).toLocaleDateString('es-MX')}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <a href={catalog.image} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline"><FiExternalLink />Ver archivo</a>
                                        <button type="button" onClick={() => setCatalogToDelete(catalog)} disabled={deletingId === catalog.id} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"><FiTrash2 />{deletingId === catalog.id ? 'Eliminando...' : 'Eliminar'}</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
            <ConfirmModal isOpen={catalogToDelete !== null} title="Eliminar catálogo" description={catalogToDelete ? `Se eliminará "${catalogToDelete.name}" de la lista y de Cloudinary.` : 'Se eliminará este catálogo.'} confirmText="Eliminar catálogo" isLoading={deletingId !== null} onCancel={() => { if (deletingId === null) setCatalogToDelete(null) }} onConfirm={() => { if (catalogToDelete) void handleDelete(catalogToDelete.id) }} />
        </main>
    )
}
