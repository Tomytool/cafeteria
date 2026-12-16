import { useEffect, useState } from "react";

export function Navbar({
  cartCount = 0,
  onOpenCart,
  canAccessAdmin = false,
  theme = "dark",
  onToggleTheme,
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isLight = theme === "light";

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const handleGoToFooter = (event) => {
    event.preventDefault();
    setIsMobileMenuOpen(false);
    document.getElementById("contacto")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-background/92 backdrop-blur-md border-b border-border/70 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-6">
        {/* Logo oficial Terránea */}
        <a
          href="#/"
          aria-label="Terránea Coffee Bar and Ceramics — Inicio"
          className="inline-flex items-center py-1.5 px-1 -ml-1 rounded-xl shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <img
            src="./logo-terranea.svg"
            alt="Terránea Coffee Bar and Ceramics"
            width={70}
            height={64}
            className="theme-logo h-12 sm:h-14 w-auto object-contain select-none motion-safe:transition-opacity motion-safe:duration-200 group-hover:opacity-85"
          />
        </a>

        {/* Navegación Desktop */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-8">
          <a
            href="#/"
            className="py-2 text-sm font-medium text-foreground/85 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            Carta de Cafés
          </a>
          <a
            href="#/fidelizacion"
            className="py-2 text-sm font-medium text-foreground/85 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            Club Terránea
          </a>
          <a
            href="#/nosotros"
            className="py-2 text-sm font-medium text-foreground/85 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            Nosotros &amp; Mapa
          </a>
          <a
            href="#contacto"
            onClick={handleGoToFooter}
            className="py-2 text-sm font-medium text-foreground/85 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            Horarios &amp; Local
          </a>
          {canAccessAdmin && (
            <a
              href="#/admin"
              className="py-1.5 px-3.5 rounded-full bg-surface-elevated border border-border hover:border-primary/60 text-xs font-semibold text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Panel Admin
            </a>
          )}
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isLight ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
              title={isLight ? "Modo oscuro" : "Modo claro"}
              className="min-w-10 min-h-10 inline-flex items-center justify-center rounded-full bg-surface-elevated border border-border hover:border-primary/60 text-foreground hover:text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isLight ? (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" />
                  <path d="M12 20v2" />
                  <path d="m4.93 4.93 1.41 1.41" />
                  <path d="m17.66 17.66 1.41 1.41" />
                  <path d="M2 12h2" />
                  <path d="M20 12h2" />
                  <path d="m6.34 17.66-1.41 1.41" />
                  <path d="m19.07 4.93-1.41 1.41" />
                </svg>
              )}
            </button>
          )}
          {onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Ver carrito de pedido (${cartCount} productos)`}
              className="relative min-h-10 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              Pedido
              {cartCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-background text-primary text-[11px] font-bold tabular-nums leading-none">
                  {cartCount}
                </span>
              )}
            </button>
          )}
        </nav>

        {/* Botón carrito móvil + modo tema + menú móvil */}
        <div className="md:hidden flex items-center gap-2">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isLight ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
              className="min-w-11 min-h-11 flex items-center justify-center rounded-xl bg-surface-elevated border border-border text-foreground hover:text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isLight ? (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" />
                  <path d="M12 20v2" />
                  <path d="m4.93 4.93 1.41 1.41" />
                  <path d="m17.66 17.66 1.41 1.41" />
                  <path d="M2 12h2" />
                  <path d="M20 12h2" />
                  <path d="m6.34 17.66-1.41 1.41" />
                  <path d="m19.07 4.93-1.41 1.41" />
                </svg>
              )}
            </button>
          )}
          {onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Ver pedido (${cartCount} productos)`}
              className="min-h-11 inline-flex items-center gap-1.5 px-3.5 rounded-full bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span className="tabular-nums">{cartCount}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={isMobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            className="min-w-11 min-h-11 flex items-center justify-center rounded-xl text-foreground/85 hover:text-primary hover:bg-surface-elevated transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
      </div>

      {/* Menú móvil desplegable */}
      {isMobileMenuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Navegación móvil"
          className="md:hidden bg-surface border-b border-border px-4 pt-2 pb-6 space-y-1"
        >
          <a
            href="#/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center min-h-11 px-2 rounded-lg text-base font-medium text-foreground/90 hover:text-primary hover:bg-surface-elevated"
          >
            Carta de Cafés
          </a>
          <a
            href="#/fidelizacion"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center min-h-11 px-2 rounded-lg text-base font-medium text-foreground/90 hover:text-primary hover:bg-surface-elevated"
          >
            Club Terránea
          </a>
          <a
            href="#/nosotros"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center min-h-11 px-2 rounded-lg text-base font-medium text-foreground/90 hover:text-primary hover:bg-surface-elevated"
          >
            Nosotros &amp; Mapa
          </a>
          <a
            href="#contacto"
            onClick={handleGoToFooter}
            className="flex items-center min-h-11 px-2 rounded-lg text-base font-medium text-foreground/90 hover:text-primary hover:bg-surface-elevated"
          >
            Horarios &amp; Local
          </a>
          {canAccessAdmin && (
            <a
              href="#/admin"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center min-h-11 px-2 rounded-lg text-base font-semibold text-primary hover:bg-surface-elevated"
            >
              Panel Admin
            </a>
          )}
        </nav>
      )}
    </header>
  );
}
