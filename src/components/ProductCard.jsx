import { useState } from "react";

function TagBadge({ tag }) {
  const isVegan = tag.toLowerCase() === "vegano";

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide border backdrop-blur-sm ${
        isVegan
          ? "bg-matcha-100/95 border-matcha-500/40 text-matcha-800"
          : "bg-background/85 border-obsidian-700/80 text-oak-300"
      }`}
    >
      {isVegan && (
        <svg
          className="w-3 h-3 shrink-0"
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
      )}
      {tag}
    </span>
  );
}

export function ProductCard({ product }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;

  return (
    <article className="group relative flex flex-col text-left rounded-2xl overflow-hidden bg-card text-card-foreground border border-card-border hover:border-primary shadow-sm hover:shadow-xl hover:shadow-black/30 transition-all duration-200 h-full p-2.5">
      {/* Fotografía enmarcada con skeleton de carga y relación 4:3 fija */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-obsidian-200">
        {!imageLoaded && (
          <div
            className="absolute inset-0 bg-obsidian-200 motion-safe:animate-pulse"
            aria-hidden="true"
          />
        )}
        <img
          src={product.image}
          alt={`${product.name} — ${product.categoryLabel}`}
          width={640}
          height={480}
          loading="lazy"
          decoding="async"
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageLoaded(true)}
          className={`h-full w-full object-cover object-center motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:scale-105 ${
            imageLoaded ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Código y etiquetas sobre la fotografía */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2">
          <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-background/82 text-foreground border border-foreground/15 backdrop-blur-sm">
            {product.code}
          </span>
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap justify-end gap-1.5">
              {product.tags.map((tag) => (
                <TagBadge key={tag} tag={tag} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cuerpo editorial en tinta obsidiana sobre cerámica blanca */}
      <div className="flex flex-1 flex-col justify-between px-2 pt-3.5 pb-1.5 gap-3.5">
        <div className="space-y-1">
          <h4 className="font-display font-normal text-xl sm:text-2xl uppercase tracking-wide text-card-foreground leading-tight">
            {product.name}
          </h4>
          <p className="text-xs sm:text-sm text-card-muted leading-relaxed line-clamp-2">
            {product.description}
          </p>
        </div>

        {/* Precio o variantes Simple / Doble */}
        <div className="pt-2.5 border-t border-card-border flex items-center justify-end gap-2">
          {hasVariants ? (
            <div className="flex flex-wrap items-center justify-end gap-1.5 w-full">
              {product.variants.map((variant) => (
                <span
                  key={variant.label}
                  className="inline-flex items-baseline gap-1.5 px-2.5 py-1 rounded-lg bg-obsidian-100 border border-card-border text-xs"
                >
                  <span className="text-card-muted font-medium">{variant.label}</span>
                  <span className="font-bold text-oak-700 tabular-nums">
                    {variant.price}
                  </span>
                </span>
              ))}
            </div>
          ) : (
            <span className="text-base sm:text-lg font-bold text-card-foreground tabular-nums tracking-tight">
              {product.price}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
