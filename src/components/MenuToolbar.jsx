export function MenuToolbar({
  searchQuery,
  onSearchChange,
  onlyVegan,
  onToggleVegan,
  viewMode,
  onViewModeChange,
}) {
  return (
    <div className="mb-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
      <div className="relative flex-1 max-w-md">
        <label htmlFor="menu-search" className="sr-only">
          Buscar en el menú
        </label>
        <svg
          className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          id="menu-search"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar café, matcha, brownie, vegano..."
          className="w-full min-h-[44px] pl-11 pr-10 py-2.5 rounded-full bg-surface-elevated border border-border text-sm sm:text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-ring transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Limpiar búsqueda"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-obsidian-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2">
        {/* Filtro Vegano */}
        <button
          type="button"
          aria-pressed={onlyVegan}
          onClick={onToggleVegan}
          className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            onlyVegan
              ? "bg-matcha-950 border-matcha-500 text-matcha-300"
              : "bg-surface-elevated border-border text-foreground/85 hover:border-primary/60"
          }`}
        >
          <svg
            className="w-4 h-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
          </svg>
          Vegano
        </button>

        {/* Selector de vista Tarjetas / Carta */}
        <div
          role="group"
          aria-label="Cambiar vista del menú"
          className="inline-flex p-1 rounded-full bg-surface-elevated border border-border"
        >
          <button
            type="button"
            aria-label="Tarjetas"
            aria-pressed={viewMode === "cards"}
            onClick={() => onViewModeChange("cards")}
            className={`min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              viewMode === "cards"
                ? "bg-card text-card-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect width="7" height="7" x="3" y="3" rx="1" />
              <rect width="7" height="7" x="14" y="3" rx="1" />
              <rect width="7" height="7" x="14" y="14" rx="1" />
              <rect width="7" height="7" x="3" y="14" rx="1" />
            </svg>
            <span className="hidden sm:inline">Tarjetas</span>
          </button>
          <button
            type="button"
            aria-label="Carta"
            aria-pressed={viewMode === "list"}
            onClick={() => onViewModeChange("list")}
            className={`min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              viewMode === "list"
                ? "bg-card text-card-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M8 6h13" />
              <path d="M8 12h13" />
              <path d="M8 18h13" />
              <path d="M3 6h.01" />
              <path d="M3 12h.01" />
              <path d="M3 18h.01" />
            </svg>
            <span className="hidden sm:inline">Carta</span>
          </button>
        </div>
      </div>
    </div>
  );
}
