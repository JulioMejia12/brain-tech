import { betterwareTheme, pinkTheme, type StoreTheme } from '../lib/storeTheme'
import { getStoreProductById, getStoreProductsByNegocioId } from '../lib/products'

export type BetterwareTheme = StoreTheme

export type BetterwareStoreConfig = {
    slug: 'betterware'
    name: string
    slogan?: string
    negocioId: string
    phone: string
    storeBasePath: string
    logo: string
    theme: BetterwareTheme
}

const betterwarePhone = process.env.NUMBER_BETTERWARE || process.env.NEXT_PUBLIC_BETTERWARE_PHONE || ''
if (process.env.NODE_ENV !== 'production' && !betterwarePhone) {
    console.warn('[tienda-betterware] Missing NUMBER_BETTERWARE env; WhatsApp CTAs hidden.')
}

export const betterwareStoreConfig: BetterwareStoreConfig = {
    slug: 'betterware',
    name: 'Bazarcito online',
    slogan: 'Betterware, Tupperware y mas ...',
    negocioId: process.env.NEXT_PUBLIC_BETTERWARE_NEGOCIO_ID || process.env.BETTERWARE_NEGOCIO_ID || '1',
    phone: betterwarePhone,
    storeBasePath: '/tienda-betterware',
    logo: '/logoBazar.png',
    theme: {
        ...pinkTheme,
        chip: pinkTheme.chip ?? pinkTheme.accent,
    },
}

export function getBetterwareStoreConfig(): BetterwareStoreConfig {
    return betterwareStoreConfig
}

export async function getBetterwareProducts(category?: string) {
    const store = getBetterwareStoreConfig()
    return getStoreProductsByNegocioId(store.negocioId, category)
}

export async function getBetterwareProductById(id: string) {
    const store = getBetterwareStoreConfig()
    return getStoreProductById(store.negocioId, id)
}
