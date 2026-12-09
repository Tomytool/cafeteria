export function AdminMenuCard({ item, onEdit, onToggleActive, onDelete }) {
  const isActive = item.isActive !== false;
  const hasVariants = Array.isArray(item.variants) && item.variants.length > 0;

  return (
    <article
      className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-colors ${
        isActive
          ? "bg-surface border-border hover:border-primary/50"
          : "bg-surface/50 border-border/50 opacity-75"
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Pequeña imagen del producto */}
        <img
          src={item.image}
          alt={item.name}
          width={80}
          height={80}
          loading="lazy"
          decoding="async"
          className="w-20 h-20 rounded-xl object-cover bg-surface-elevated shrink-0 border border-border"
        />

        {/* Título, categoría, descripción y valor */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-[10px] font-mono text-primary font-semibold">
              {item.code}
            </span>
            <span className="text-[11px] text-muted-foreground uppercase tracking-wider">
              {item.categoryLabel}
            </span>
            {!isActive && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-obsidian-800 border border-border text-muted-foreground">
                Oculto
              </span>
            )}
          </div>

          <h4 className="font-display text-lg sm:text-xl uppercase tracking-wide text-foreground leading-tight">
            {item.name}
          </h4>

          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {item.description}
          </p>

          <div className="pt-1">
            {hasVariants ? (
              <div className="flex flex-wrap gap-1.5">
                {item.variants.map((variant) => (
                  <span
                    key={variant.label}
                    className="inline-flex items-baseline gap-1 px-2 py-0.5 rounded-md bg-surface-elevated border border-border text-[11px]"
                  >
                    <span className="text-muted-foreground">{variant.label}:</span>
                    <strong className="text-primary tabular-nums">{variant.price}</strong>
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-sm font-bold text-primary tabular-nums">
                {item.price}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Acciones CRUD */}
      <div className="pt-3 border-t border-border/70 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => onToggleActive(item)}
          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-surface-elevated border border-border hover:border-primary/60 text-xs font-medium text-foreground cursor-pointer"
        >
          {isActive ? "Ocultar" : "Mostrar"}
        </button>
        <button
          type="button"
          onClick={() => onEdit(item)}
          className="min-h-[38px] px-4 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary-hover text-xs font-bold cursor-pointer"
        >
          Editar
        </button>
        <button
          type="button"
          onClick={() => onDelete(item)}
          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-red-950/60 border border-red-500/40 hover:bg-red-900/60 text-xs font-semibold text-red-200 cursor-pointer"
        >
          Eliminar
        </button>
      </div>
    </article>
  );
}
