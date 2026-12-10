import StorefrontProductNewForm from '@/app/components/storefront/StorefrontProductNewForm'
import { betterwareStoreConfig } from '../../storeConfig'

export default function NewBetterwareProductPage() {
    return <StorefrontProductNewForm store={betterwareStoreConfig} />
}
