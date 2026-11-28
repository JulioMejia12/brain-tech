type BetterwareFooterProps = {
    backgroundColor?: string
    textColor?: string
    mutedTextColor?: string
    borderColor?: string
}

const BetterwareFooter = ({
    backgroundColor = '#0E7490',
    textColor = '#FFFFFF',
    mutedTextColor = 'rgba(255, 255, 255, 0.85)',
    borderColor = 'rgba(255, 255, 255, 0.2)',
}: BetterwareFooterProps) => {
    return (
        <footer className="border-t" style={{ backgroundColor, borderColor, color: textColor }}>
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between px-6 py-6 text-sm md:flex-row">
                <div style={{ color: mutedTextColor }}>
                    © {new Date().getFullYear()} Brain Tech. Todos los derechos reservados.
                </div>
            </div>
        </footer>
    )
}

export default BetterwareFooter
