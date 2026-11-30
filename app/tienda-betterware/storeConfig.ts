import type { StorefrontConfig } from '../lib/storefrontConfig'
import { betterwareTheme, type StoreTheme } from '../lib/storeTheme'

export type BetterwareTheme = StoreTheme

export type BetterwareStoreConfig = StorefrontConfig & {
    slug: 'betterware'
    logo: string
    theme: BetterwareTheme
}

const betterwarePhone = process.env.NUMBER_BETTERWARE || process.env.NEXT_PUBLIC_BETTERWARE_PHONE || ''
if (process.env.NODE_ENV !== 'production' && !betterwarePhone) {
    console.warn('[tienda-betterware] Missing NUMBER_BETTERWARE env; WhatsApp CTAs hidden.')
}

export const betterwareStoreConfig: BetterwareStoreConfig = {
    slug: 'betterware',
    name: 'Distribución Alma Morales',
    slogan: 'Betterware, Tupperware y mas ...',
    negocioId: process.env.ALMA_NEGOCIO_ID || process.env.BETTERWARE_NEGOCIO_ID || process.env.NEXT_PUBLIC_BETTERWARE_NEGOCIO_ID || '4',
    phone: betterwarePhone,
    storeBasePath: '/tienda-betterware',
    logo: 'https://res.cloudinary.com/ddfj0omil/image/upload/v1795924594/Logo-alma_kv46to.png',
    theme: {
        ...betterwareTheme,
        chip: betterwareTheme.chip ?? betterwareTheme.accent,
    },
}

export function getBetterwareStoreConfig(): BetterwareStoreConfig {
    return betterwareStoreConfig
}
