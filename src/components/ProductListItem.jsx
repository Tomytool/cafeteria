export function ProductListItem({ product, showThumbnail = false }) {
  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;

  return (
    <article className="group w-full min-h-[68px] flex items-center gap-4 p-3.5 sm:p-4 rounded-xl bg-surface hover:bg-surface-elevated border border-border/80 hover:border-primary/70 text-left transition-colors duration-200">
      {showThumbnail && product.image ? (
        <img
          src={product.image}
          alt={product.name}
          width={56}
          height={56}
          loading="lazy"
          decoding="async"
          className="w-14 h-14 rounded-lg object-cover shrink-0 bg-surface-elevated border border-border"
        />
      ) : (
        <span className="w-9 h-9 rounded-lg bg-surface-elevated border border-border flex items-center justify-center text-xs font-mono font-semibold text-primary shrink-0">
          {product.code}
        </span>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-display font-normal text-lg sm:text-xl uppercase tracking-wide text-foreground">
            {product.name}
          </h4>
          {product.tags?.map((tag) => {
            const isVegan = tag.toLowerCase() === "vegano";
            return (
              <span
                key={tag}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                  isVegan
                    ? "bg-matcha-950 border-matcha-500/50 text-matcha-300"
                    : "bg-surface-elevated border-border text-primary"
                }`}
              >
                {tag}
              </span>
            );
          })}
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 leading-relaxed">
          {product.description}
        </p>
      </div>

      <div className="shrink-0 text-right pl-2">
        {hasVariants ? (
          <div className="flex flex-col items-end gap-0.5 text-xs">
            {product.variants.map((variant) => (
              <div key={variant.label} className="flex items-baseline gap-1.5">
                <span className="text-muted-foreground">{variant.label}</span>
                <span className="font-bold text-primary tabular-nums text-sm">
                  {variant.price}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <span className="font-bold text-sm sm:text-base text-primary tabular-nums whitespace-nowrap">
            {product.price}
          </span>
        )}
      </div>
    </article>
  );
}
