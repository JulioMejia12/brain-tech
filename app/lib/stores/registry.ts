import type { StorefrontConfig } from '../storefrontConfig'
import { tiendaBetterwareStore } from './tienda-betterware'
import { marronStore } from './marron'
import { bazarcitoStore } from './bazarcito'
import { cremeriaStore } from './cremeria'

export const storefronts: StorefrontConfig[] = [tiendaBetterwareStore, marronStore, bazarcitoStore, cremeriaStore]

export function getStoreBySlug(slug: string) {
    return storefronts.find((s) => s.slug === slug)
}

export function getStoreByPath(pathname: string | null | undefined) {
    if (!pathname) return undefined
    return storefronts.find((s) => pathname === s.storeBasePath || pathname.startsWith(`${s.storeBasePath}/`))
}

export function getStoreByNegocioId(negocioId: number | string) {
    const n = Number(negocioId)
    return storefronts.find((s) => Number(s.negocioId) === n)
}
