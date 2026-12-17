import StorefrontProductNewForm from '@/app/components/storefront/StorefrontProductNewForm'
import { marronStoreConfig } from '../../storeConfig'

export default function NewMarronProductPage() {
    return <StorefrontProductNewForm store={marronStoreConfig} />
}
