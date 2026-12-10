import type { StoreTheme } from './storeTheme'

export type StorefrontCopy = {
    aboutTitle?: string
    aboutText?: string
    whatsappGreeting?: string
    catalogBadgeClass?: string
    catalogTextColor?: string
    associate?: {
        enabled: boolean
        title: string
        intro: string
        bullets: string[]
        ctaLabel?: string
        ctaMessage?: string
    }
}

export type StorefrontConfig = {
    slug: string
    name: string
    slogan?: string
    negocioId: string
    phone: string
    storeBasePath: string
    logo?: string
    theme: StoreTheme
    defaultCategory?: string
    copy?: StorefrontCopy
}

export type StorefrontContactConfig = Pick<StorefrontConfig, 'name' | 'phone' | 'storeBasePath'>
