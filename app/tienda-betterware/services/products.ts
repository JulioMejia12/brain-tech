import { Prisma } from '@prisma/client'
import { prisma } from '@/app/lib/prisma'
import { mapItemToProduct } from '@/app/lib/products/mappers'
import type { Product } from '@/app/lib/products/types'

const BETTERWARE_NEGOCIO_ID = Number(process.env.ALMA_NEGOCIO_ID || process.env.BETTERWARE_NEGOCIO_ID || process.env.NEXT_PUBLIC_BETTERWARE_NEGOCIO_ID || '4')

async function getBetterwareProductByIdFromApi(id: string): Promise<Product | undefined> {
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const url = new URL(`/api/products/${encodeURIComponent(id)}`, base)
    url.searchParams.set('negocioId', String(BETTERWARE_NEGOCIO_ID))

    const res = await fetch(url, { cache: 'no-store' })
    if (res.status === 404) return undefined
    if (!res.ok) throw new Error(`Failed to fetch Betterware product ${id}: HTTP ${res.status}`)

    const body = await res.json()
    const item = body?.data || body
    if (!item || Number(item.negocioId) !== BETTERWARE_NEGOCIO_ID) return undefined

    return mapItemToProduct(item)
}

export async function getBetterwareProducts(category?: string): Promise<Product[]> {
    const isServer = typeof window === 'undefined'

    if (isServer) {
        try {
            const rows = category
                ? await prisma.$queryRaw<Array<{ id: number }>>(Prisma.sql`
                    SELECT p.id
                    FROM Product p
                    LEFT JOIN Category c ON c.id = p.categoryId
                    WHERE p.negocioId = ${BETTERWARE_NEGOCIO_ID} AND c.name = ${category}
                    ORDER BY p.createdAt DESC
                `)
                : await prisma.$queryRaw<Array<{ id: number }>>(Prisma.sql`
                    SELECT p.id
                    FROM Product p
                    WHERE p.negocioId = ${BETTERWARE_NEGOCIO_ID}
                    ORDER BY p.createdAt DESC
                `)

            if (!rows.length) return []

            const items = await prisma.product.findMany({
                where: { id: { in: rows.map((row) => row.id) } },
                include: { category: true },
                orderBy: { createdAt: 'desc' },
            })

            return items.map(mapItemToProduct)
        } catch (error) {
            console.error('Prisma fetch for Betterware failed; returning empty list on server:', error)
            return []
        }
    }

    const params = new URLSearchParams({ negocioId: String(BETTERWARE_NEGOCIO_ID) })
    if (category) params.set('category', category)
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const url = new URL(`/api/products?${params.toString()}`, base).toString()
    const res = await fetch(url, { cache: 'no-store' })
    if (!res.ok) throw new Error(`Failed to fetch Betterware products: HTTP ${res.status}`)

    const body = await res.json()
    const items = Array.isArray(body?.data) ? body.data : []
    return items.map(mapItemToProduct)
}

export async function getBetterwareProductById(id: string): Promise<Product | undefined> {
    if (!id || !/^\d+$/.test(id)) return undefined
    const isServer = typeof window === 'undefined'

    if (isServer) {
        try {
            const rows = await prisma.$queryRaw<Array<{ id: number }>>(Prisma.sql`
                SELECT id
                FROM Product
                WHERE id = ${Number(id)} AND negocioId = ${BETTERWARE_NEGOCIO_ID}
                LIMIT 1
            `)

            if (!rows.length) return await getBetterwareProductByIdFromApi(id)

            const item = await prisma.product.findUnique({ where: { id: Number(id) }, include: { category: true } })
            return item ? mapItemToProduct(item) : undefined
        } catch (error) {
            console.error('Prisma get Betterware product by id failed; falling back to API on server:', error)
            try {
                return await getBetterwareProductByIdFromApi(id)
            } catch (fallbackError) {
                console.error('Betterware product by id API fallback failed on server:', fallbackError)
                return undefined
            }
        }
    }

    return getBetterwareProductByIdFromApi(id)
}

export { BETTERWARE_NEGOCIO_ID }
