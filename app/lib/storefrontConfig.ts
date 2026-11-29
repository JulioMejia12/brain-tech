import type { StoreTheme } from './storeTheme'

export type StorefrontConfig = {
    slug: string
    name: string
    slogan?: string
    negocioId: string
    phone: string
    storeBasePath: string
    logo?: string
    theme?: StoreTheme
}

export type StorefrontContactConfig = Pick<StorefrontConfig, 'name' | 'phone' | 'storeBasePath'>
