import { pinkTheme } from '../storeTheme'
import type { StorefrontConfig } from '../storefrontConfig'

export const bazarcitoStore: StorefrontConfig = {
    slug: 'bazarcito',
    name: 'Mi Tienda-online',
    slogan: 'Betterware, Tupperware y más',
    negocioId: process.env.NEXT_PUBLIC_BAZARCITO_NEGOCIO_ID || process.env.BAZARCITO_NEGOCIO_ID || '1',
    phone: process.env.NEXT_PUBLIC_BAZARCITO_PHONE || process.env.NUMBER_BAZARCITO || '',
    storeBasePath: '/bazarcito',
    logo: '/logoBazar.png',
    theme: { ...pinkTheme, chip: pinkTheme.chip ?? pinkTheme.accent },
    defaultCategory: 'Navidad',
    copy: {
        aboutTitle: 'Nosotros',
        aboutText: 'Somos una tienda en línea enfocada en ofrecer productos útiles, prácticos y accesibles para tu hogar. Aquí encontrarás artículos de organización, cocina, limpieza, almacenamiento y mucho más. En Mi tienda online buscamos hacer tus compras más fáciles mediante atención rápida por WhatsApp y un catálogo pensado para ayudarte en tu día a día. ✨ Calidad, atención y practicidad en un solo lugar.',
        whatsappGreeting: 'Hola, me interesan los productos de {store}.',
        catalogBadgeClass: 'bg-pink-100 text-pink-700',
        catalogTextColor: '#7a1858',
        associate: {
            enabled: true,
            title: 'Conviértete en Asociado Betterware y Tupperware',
            intro: 'Empieza a vender productos Betterware ó Tupperware y genera ingresos extra con horarios flexibles y apoyo de nuestro equipo.',
            bullets: ['Gana por tus ventas', 'Productos fáciles de vender', 'Atención personalizada', 'Crece con nosotros'],
            ctaLabel: 'Contáctanos por WhatsApp',
            ctaMessage: 'Hola, me interesan los productos de Bazarcito online. ¿Me pueden compartir información y promociones disponibles?',
        },
    },
}
