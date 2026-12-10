import StorefrontProductNewForm from '@/app/components/storefront/StorefrontProductNewForm'
import { bazarcitoStoreConfig } from '../../storeConfig'

export default function NewBazarcitoProductPage() {
    return <StorefrontProductNewForm store={bazarcitoStoreConfig} />
}
