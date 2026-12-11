'use client'

import { useState, type CSSProperties } from 'react'
import { FaFacebookF } from 'react-icons/fa'
import {
    openProductFacebookShare,
    type ProductFacebookShareResult,
} from '../../lib/productFacebookShare'
import type { ShareableProduct } from '../../lib/productWhatsAppShare'
import ButtonSpinner from '../ui/ButtonSpinner'

export type ProductFacebookShareButtonProps = {
    product: ShareableProduct
    storeBasePath: string
    storeSlug?: string
    shareBaseUrl?: string
    productPath?: 'detail' | 'store' | 'share'
    includePreview?: boolean
    storeName?: string
    quote?: string
    hashtag?: string
    label?: string
    showIcon?: boolean
    showLabel?: boolean
    className?: string
    style?: CSSProperties
    disabled?: boolean
    onShared?: (result: ProductFacebookShareResult) => void
}

const defaultClassName =
    'inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-2 text-sm font-semibold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70'

export default function ProductFacebookShareButton({
    product,
    storeBasePath,
    storeSlug,
    shareBaseUrl,
    productPath = 'detail',
    includePreview,
    storeName,
    quote,
    hashtag,
    label = 'Compartir',
    showIcon = true,
    showLabel = true,
    className = defaultClassName,
    style,
    disabled = false,
    onShared,
}: ProductFacebookShareButtonProps) {
    const [sharing, setSharing] = useState(false)

    const handleShare = () => {
        if (disabled || sharing) return

        setSharing(true)
        const result = openProductFacebookShare({
            product,
            storeBasePath,
            storeSlug,
            shareBaseUrl,
            productPath,
            includePreview,
            storeName,
            quote,
            hashtag,
        })

        if (result) onShared?.(result)
        window.setTimeout(() => setSharing(false), 400)
    }

    return (
        <button
            type="button"
            onClick={handleShare}
            disabled={disabled || sharing}
            className={className}
            style={style}
            title="Abre Facebook para compartir este producto en un grupo o perfil"
            aria-label="Compartir por Facebook: abre Facebook para compartir este producto"
        >
            {sharing ? (
                <ButtonSpinner className="h-4 w-4 text-current" />
            ) : showIcon ? (
                <FaFacebookF className="h-4 w-4" />
            ) : null}
            {showLabel ? <span>{sharing ? 'Abriendo...' : label}</span> : null}
        </button>
    )
}
