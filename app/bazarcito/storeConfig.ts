import { bazarcitoStore } from '@/app/lib/stores/bazarcito'
import type { StorefrontConfig } from '@/app/lib/storefrontConfig'

export type BazarcitoStoreConfig = StorefrontConfig & { slug: 'bazarcito' }

export const bazarcitoStoreConfig = bazarcitoStore as BazarcitoStoreConfig

export function getBazarcitoStoreConfig() {
    return bazarcitoStoreConfig
}
