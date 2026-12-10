import { getBazarcitoProductById } from '@/app/lib/products'
import { getMarronProductById } from '@/app/marron/services/products'
import { getCremeriaProductById } from '@/app/cremeria/services/products'
import { getBetterwareProductById } from '@/app/tienda-betterware/services/products'
import type { Product } from '@/app/lib/products/types'

type GetById = (id: string) => Promise<Product | undefined>

export const productServiceBySlug: Record<string, GetById> = {
    bazarcito: getBazarcitoProductById,
    marron: getMarronProductById,
    cremeria: getCremeriaProductById,
    'tienda-betterware': getBetterwareProductById,
}
