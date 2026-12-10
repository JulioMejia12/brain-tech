import { pinkTheme } from '../storeTheme'
import type { StorefrontConfig } from '../storefrontConfig'

export const bazarcitoStore: StorefrontConfig = {
    slug: 'bazarcito',
    name: 'Bazarcito',
    slogan: 'Tus compras facil y rapido',
    negocioId: process.env.NEXT_PUBLIC_BAZARCITO_NEGOCIO_ID || '1',
    phone: process.env.NEXT_PUBLIC_BAZARCITO_PHONE || '',
    storeBasePath: '/bazarcito',
    logo: '/bazarcito.png',
    theme: pinkTheme,
    defaultCategory: 'Productos de temporada',
    copy: {
        whatsappGreeting: 'Hola, me interesan los productos de {store}.',
        catalogBadgeClass: 'bg-pink-100 text-pink-700',
    },
}
