export type StoreTheme = {
    pageBg: string
    surface: string
    cardBg: string
    text: string
    mutedText: string
    border: string
    brand: string
    brandStrong: string
    onBrand: string
    accent: string
    chip: string
}

// export const betterwareTheme: StoreTheme = {
//     background: 'purple',
//     text: '#ffffff',
//     mutedText: 'rgba(255, 255, 255, 0.8)',
//     primary: '#7F5D99',
//     secondary: '#4C2365',
//     surface: 'rgba(76, 35, 101, 0.78)',
//     border: 'rgba(255, 255, 255, 0.15)',
// }

// export const betterwareTheme: StoreTheme = {
//     background: '#005461',
//     text: '#F4F4F4',
//     mutedText: 'rgba(244, 244, 244, 0.8)',
//     primary: '#00B7B5',
//     secondary: '#018790',
//     surface: 'rgba(0, 84, 97, 0.78)',
//     border: 'rgba(244, 244, 244, 0.15)',
// }

// export const betterwareTheme2: StoreTheme2 = {
//     background: '#ff66d9',       // El fondo general magenta vibrante que ya tienes atrás
//     text: '#1F2937',             // Texto oscuro principal (para "Abraza Igor 2 en 1" y "$549.00")
//     mutedText: '#4B5563',        // Texto gris medio (para la descripción, medidas y material)
//     primary: '#fff',          // Tu rosa brillante
//     secondary: '#ff99e6',        // El magenta intenso del botón "Pedir"
//     surface: '#FFFFFF',          // <-- ESTE es el que pinta de BLANCO el bloque de texto de la card
//     border: '#E5E7EB',           // Borde gris claro para la línea divisoria encima de los precios
// }

export const betterwareTheme: StoreTheme = {
    pageBg: '#06B6D4',      // Fondo general de página
    surface: '#0E7490',     // Secciones/contraste
    cardBg: '#FFFFFF',      // Tarjetas y paneles
    text: '#0F172A',        // Texto principal
    mutedText: '#475569',   // Texto secundario
    border: '#67E8F9',      // Bordes/sutiles
    brand: '#0891B2',       // Acción/marca principal
    brandStrong: '#0E7490', // Marca fuerte/hover
    onBrand: '#FFFFFF',     // Texto sobre marca
    accent: '#CFFAFE',      // Acento suave
    chip: '#CFFAFE',        // Badges
};

export const pinkTheme: StoreTheme = {
    pageBg: '#ffb6ef',      // Rosa vibrante principal para el fondo general
    surface: '#db2777',     // Magenta profundo para secciones de contraste (ej. headers o banners)
    cardBg: '#FFFFFF',      // Blanco puro para tarjetas y paneles de producto
    text: '#0F172A',        // Texto oscuro principal (títulos y precios sobre blanco)
    mutedText: '#475569',   // Texto secundario (descripción y detalles)
    border: '#ffb6ef',      // Rosa claro pastel para bordes y divisores sutiles
    brand: '#e649c3',       // Rosa intenso para botones de acción ("Pedir")
    brandStrong: '#c0269e', // Magenta oscuro para estado hover y énfasis fuerte
    onBrand: '#FFFFFF',     // Texto blanco sobre los botones de marca
    accent: '#ffe3f8',      // Rosa ultra suave para fondos destacados secundarios
    chip: '#ffb6ef',        // Tu tono rosa pastel claro para badges y etiquetas
};
