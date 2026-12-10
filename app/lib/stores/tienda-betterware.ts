import { betterwareTheme } from '../storeTheme'
import type { StorefrontConfig } from '../storefrontConfig'

export const tiendaBetterwareStore: StorefrontConfig = {
    slug: 'tienda-betterware',
    name: 'Ventas Churrin',
    slogan: 'Betterware, Tupperware y mas ...',
    negocioId: process.env.NEXT_PUBLIC_ALMA_NEGOCIO_ID || process.env.NEXT_PUBLIC_BETTERWARE_NEGOCIO_ID || '4',
    phone: process.env.NEXT_PUBLIC_ALMA_PHONE || '',
    storeBasePath: '/tienda-betterware',
    logo: 'https://res.cloudinary.com/ddfj0omil/image/upload/v1795924594/Logo-alma_kv46to.png',
    theme: { ...betterwareTheme, chip: betterwareTheme.chip ?? betterwareTheme.accent },
    defaultCategory: 'Productos de temporada',
    copy: {
        aboutTitle: 'Nosotros',
        aboutText: 'En Tienda Betterware encontrarás productos prácticos para tu hogar, con atención directa por WhatsApp y un catálogo pensado para facilitar tus compras.',
        whatsappGreeting: 'Hola, me interesan los productos de {store}.',
        catalogBadgeClass: 'bg-cyan-100 text-cyan-700',
        catalogTextColor: '#0e7490',
        associate: {
            enabled: true,
            title: 'Conviértete en Asociado Betterware y Tupperware',
            intro: 'Empieza a vender productos Betterware ó Tupperware y genera ingresos extra con horarios flexibles y apoyo de nuestro equipo.',
            bullets: ['Gana por tus ventas', 'Productos fáciles de vender', 'Atención personalizada', 'Crece con nosotros'],
            ctaLabel: 'Contáctanos por WhatsApp',
            ctaMessage: 'Hola, me interesa convertirme en asociado Betterware y Tupperware. ¿Me pueden compartir más información?',
        },
    },
}
