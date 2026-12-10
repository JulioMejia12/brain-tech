import StorefrontCatalogAdmin from '@/app/components/storefront/StorefrontCatalogAdmin'
import { betterwareStoreConfig } from '../storeConfig'

export default function BetterwareCatalogPage() {
    return <StorefrontCatalogAdmin store={betterwareStoreConfig} />
}
