import type { Metadata } from 'next'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.localhub.online'
const marronHeroImage = 'https://res.cloudinary.com/ddfj0omil/image/upload/v1779923687/WhatsApp_Image_2026-05-20_at_10.56.58_PM_xxualo.jpg'

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: 'Marron',
    description: 'Compra productos de Marron y recibe atención directa por WhatsApp.',
    openGraph: {
        title: 'Marron',
        description: 'Compra productos de Marron y recibe atención directa por WhatsApp.',
        url: `${siteUrl}/marron`,
        siteName: 'LocalHub',
        type: 'website',
        images: [
            {
                url: marronHeroImage,
                width: 1200,
                height: 630,
                alt: 'Marron',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Marron',
        description: 'Compra productos de Marron y recibe atención directa por WhatsApp.',
        images: [marronHeroImage],
    },
}

export default function MarronLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
