'use client'

import { useState, type CSSProperties } from 'react'
import { FaFacebookF } from 'react-icons/fa'
import {
    shareProductOnFacebook,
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

    const handleShare = async () => {
        if (disabled || sharing) return

        setSharing(true)
        try {
            const result = await shareProductOnFacebook({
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
        } finally {
            window.setTimeout(() => setSharing(false), 400)
        }
    }

    return (
        <button
            type="button"
            onClick={handleShare}
            disabled={disabled || sharing}
            className={className}
            style={style}
            title="Compartir en un grupo de Facebook (elige el grupo en la app)"
            aria-label="Compartir por Facebook en un grupo: abre la app para elegir el grupo"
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
