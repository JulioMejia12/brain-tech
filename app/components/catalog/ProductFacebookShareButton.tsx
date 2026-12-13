'use client'

import { useState, type CSSProperties } from 'react'
import { FaCheck, FaFacebookF } from 'react-icons/fa'
import {
    buildProductFacebookShare,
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
    const [copied, setCopied] = useState(false)

    const handleShare = async () => {
        if (disabled || sharing) return

        setSharing(true)
        const result = buildProductFacebookShare({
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

        try {
            if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
                try {
                    await navigator.share({
                        title: product.name,
                        text: result.message,
                        url: result.productUrl,
                    })
                    onShared?.(result)
                    return
                } catch (error) {
                    if (error instanceof Error && error.name === 'AbortError') return
                }
            }

            try {
                await navigator.clipboard.writeText(`${result.message}\n\n${result.productUrl}`)
                setCopied(true)
                window.setTimeout(() => setCopied(false), 2500)
                onShared?.(result)
            } catch {
                window.open(result.facebookUrl, '_blank', 'noopener,noreferrer')
                onShared?.(result)
            }
        } finally {
            window.setTimeout(() => setSharing(false), 400)
        }
    }

    const copiedLabel = '¡Enlace copiado! Pégalo en tu grupo'

    return (
        <button
            type="button"
            onClick={handleShare}
            disabled={disabled || sharing}
            className={className}
            style={style}
            title={copied ? copiedLabel : 'Comparte este producto en tu grupo de Facebook'}
            aria-label={copied ? copiedLabel : 'Compartir por Facebook en un grupo'}
            aria-live="polite"
        >
            {sharing ? (
                <ButtonSpinner className="h-4 w-4 text-current" />
            ) : copied ? (
                <FaCheck className="h-4 w-4" />
            ) : showIcon ? (
                <FaFacebookF className="h-4 w-4" />
            ) : null}
            {showLabel || copied ? (
                <span>{copied ? copiedLabel : sharing ? 'Abriendo...' : label}</span>
            ) : null}
        </button>
    )
}
