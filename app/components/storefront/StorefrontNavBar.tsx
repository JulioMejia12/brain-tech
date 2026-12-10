'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import NavBar from '@/app/components/layout/NavBar'
import type { StorefrontConfig } from '@/app/lib/storefrontConfig'

export default function StorefrontNavBar({
    store,
    query: controlledQuery,
    onQueryChange,
    hideOnMobile = false,
}: {
    store: StorefrontConfig
    query?: string
    onQueryChange?: (value: string) => void
    hideOnMobile?: boolean
}) {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const query = controlledQuery ?? searchParams.get('q') ?? ''

    const handleQueryChange = (value: string) => {
        if (onQueryChange) { onQueryChange(value); return }
        const params = new URLSearchParams(searchParams.toString())
        if (value.trim()) params.set('q', value)
        else params.delete('q')
        const basePath = store.storeBasePath || pathname
        router.push(`${basePath}${params.toString() ? `?${params.toString()}` : ''}`, { scroll: false })
    }

    return (
        <NavBar
            primary={store.theme.brand}
            textColor={store.theme.onBrand}
            textColorLogo={store.theme.onBrand}
            title={store.name}
            slogan={store.slogan}
            logo={store.logo}
            query={query}
            onQueryChange={handleQueryChange}
            hideOnMobile={hideOnMobile}
            showAvatar
        />
    )
}
