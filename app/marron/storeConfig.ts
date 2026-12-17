import { marronStore } from '@/app/lib/stores/marron'
import type { StorefrontConfig } from '@/app/lib/storefrontConfig'

export type MarronStoreConfig = StorefrontConfig & { slug: 'marron' }

export const marronStoreConfig = marronStore as MarronStoreConfig

export function getMarronStoreConfig() {
    return marronStoreConfig
}
