import { useEffect, useState } from "react";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full bg-background/92 backdrop-blur-md border-b border-border/70 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 sm:h-24 flex items-center justify-between gap-6">
        {/* Logo oficial Terránea */}
        <a
          href="#"
          aria-label="Terránea Coffee Bar and Ceramics — Inicio"
          className="inline-flex items-center py-1.5 px-1 -ml-1 rounded-xl shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <img
            src="./logo-terranea.svg"
            alt="Terránea Coffee Bar and Ceramics"
            width={70}
            height={64}
            className="h-14 sm:h-16 w-auto object-contain select-none motion-safe:transition-opacity motion-safe:duration-200 group-hover:opacity-85"
          />
        </a>

        {/* Navegación Desktop */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-8">
          <a
            href="#menu"
            className="py-2 text-sm font-medium text-foreground/85 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            Carta de Cafés
          </a>
          <a
            href="#nosotros"
            className="py-2 text-sm font-medium text-foreground/85 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            Nosotros &amp; Mapa
          </a>
          <a
            href="#contacto"
            className="py-2 text-sm font-medium text-foreground/85 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            Horarios &amp; Local
          </a>
        </nav>

        {/* Botón menú móvil */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={isMobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
          className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-foreground/85 hover:text-primary hover:bg-surface-elevated transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            {isMobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Menú móvil desplegable */}
      {isMobileMenuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Navegación móvil"
          className="md:hidden bg-surface border-b border-border px-4 pt-2 pb-6 space-y-1"
        >
          <a
            href="#menu"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center min-h-[44px] px-2 rounded-lg text-base font-medium text-foreground/90 hover:text-primary hover:bg-surface-elevated"
          >
            Carta de Cafés
          </a>
          <a
            href="#nosotros"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center min-h-[44px] px-2 rounded-lg text-base font-medium text-foreground/90 hover:text-primary hover:bg-surface-elevated"
          >
            Nosotros &amp; Mapa
          </a>
          <a
            href="#contacto"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center min-h-[44px] px-2 rounded-lg text-base font-medium text-foreground/90 hover:text-primary hover:bg-surface-elevated"
          >
            Horarios &amp; Local
          </a>
        </nav>
      )}
    </header>
  );
}
