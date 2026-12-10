import type { StorefrontConfig } from '@/app/lib/storefrontConfig'

export default function StorefrontFooter({ store }: { store: StorefrontConfig }) {
    const theme = store.theme
    return (
        <footer className="border-t" style={{ backgroundColor: theme.surface, borderColor: 'rgba(255,255,255,0.2)', color: theme.onBrand }}>
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between px-6 py-6 text-sm md:flex-row">
                <div style={{ color: 'rgba(255,255,255,0.85)' }}>
                    © {new Date().getFullYear()} {store.name}. Todos los derechos reservados.
                </div>
            </div>
        </footer>
    )
}
