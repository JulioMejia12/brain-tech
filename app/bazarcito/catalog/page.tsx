import StorefrontCatalogAdmin from '@/app/components/storefront/StorefrontCatalogAdmin'
import { bazarcitoStoreConfig } from '../storeConfig'

export default function BazarcitoCatalogPage() {
    return <StorefrontCatalogAdmin store={bazarcitoStoreConfig} />
}
