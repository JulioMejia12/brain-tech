'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import NavBar from '../components/layout/NavBar'

export type BetterwareNavBarProps = {
    textColor?: string
    backgroundColor?: string
    title?: string
    slogan?: string
    logo?: string
    hideOnMobile?: boolean
    storeBasePath?: string
    query?: string
    onQueryChange?: (value: string) => void
}

export default function BetterwareNavBar({
    textColor = '#0F172A',
    backgroundColor = '#06B6D4',
    title = 'Tienda Betterware',
    slogan,
    logo,
    hideOnMobile = false,
    storeBasePath,
    query: controlledQuery,
    onQueryChange,
}: BetterwareNavBarProps) {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const query = controlledQuery ?? searchParams.get('q') ?? ''

    const handleQueryChange = (value: string) => {
        if (onQueryChange) {
            onQueryChange(value)
            return
        }

        const params = new URLSearchParams(searchParams.toString())

        if (value.trim()) {
            params.set('q', value)
        } else {
            params.delete('q')
        }

        const basePath = storeBasePath || pathname
        const newPath = `${basePath}${params.toString() ? `?${params.toString()}` : ''}`
        router.push(newPath, { scroll: false })
    }

    return (
        <NavBar
            primary={backgroundColor}
            textColor={textColor}
            textColorLogo={textColor}
            title={title}
            slogan={slogan}
            logo={logo}
            query={query}
            onQueryChange={handleQueryChange}
            hideOnMobile={hideOnMobile}
            showAvatar
        />
    )
}
