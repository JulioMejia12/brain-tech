import StorefrontCatalogAdmin from '@/app/components/storefront/StorefrontCatalogAdmin'
import { marronStoreConfig } from '../storeConfig'

export default function MarronCatalogPage() {
    return <StorefrontCatalogAdmin store={marronStoreConfig} />
}
