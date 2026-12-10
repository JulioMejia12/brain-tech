import type { StorefrontConfig } from '../storefrontConfig'

export const cremeriaStore: StorefrontConfig = {
    slug: 'cremeria',
    name: 'Cremería',
    slogan: '',
    negocioId: process.env.NEXT_PUBLIC_CREMERIA_NEGOCIO_ID || '3',
    phone: process.env.NEXT_PUBLIC_CREMERIA_PHONE || '',
    storeBasePath: '/cremeria',
    logo: '',
    theme: {
        pageBg: '#FFF7ED',
        surface: '#9A3412',
        cardBg: '#FFFFFF',
        text: '#1F2937',
        mutedText: '#6B7280',
        border: '#FED7AA',
        brand: '#EA580C',
        brandStrong: '#C2410C',
        onBrand: '#FFFFFF',
        accent: '#FFEDD5',
        chip: '#FFEDD5',
    },
    defaultCategory: 'Productos de temporada',
    copy: {
        whatsappGreeting: 'Hola, me interesan los productos de {store}.',
        catalogBadgeClass: 'bg-orange-100 text-orange-700',
    },
}
