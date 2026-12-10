import { tiendaBetterwareStore } from '@/app/lib/stores/tienda-betterware'
import type { StorefrontConfig } from '@/app/lib/storefrontConfig'

export type BetterwareStoreConfig = StorefrontConfig & { slug: 'tienda-betterware'; logo: string }

export const betterwareStoreConfig = tiendaBetterwareStore as BetterwareStoreConfig

export function getBetterwareStoreConfig() {
    return betterwareStoreConfig
}
