import { useState } from "react";
import { parseClpPrice } from "../utils/orderUtils";

function TagBadge({ tag }) {
  const isVegan = tag.toLowerCase() === "vegano";

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border backdrop-blur-sm ${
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

export function ProductCard({ product, onAddToCart }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
  const activeVariant = hasVariants
    ? product.variants[selectedVariantIdx] ?? product.variants[0]
    : null;
  const displayPrice = activeVariant ? activeVariant.price : product.price;
  const numericPrice = parseClpPrice(displayPrice);

  const handleAdd = () => {
    if (!onAddToCart) return;
    onAddToCart({
      product,
      variantLabel: activeVariant?.label || "",
      unitPrice: numericPrice,
      displayPrice,
      quantity,
    });
    setQuantity(1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="group relative flex flex-col text-center items-center w-full max-w-[300px] mx-auto rounded-2xl overflow-hidden bg-card text-card-foreground border border-card-border hover:border-primary shadow-sm hover:shadow-xl hover:shadow-black/30 transition-all duration-200 h-full p-1.5">
      {/* Fotografía centrada y completa dentro de la tarjeta cerámica */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-obsidian-100 flex items-center justify-center">
        {!imageLoaded && (
          <div
            className="absolute inset-0 bg-obsidian-200 motion-safe:animate-pulse"
            aria-hidden="true"
          />
        )}
        <img
          src={product.image}
          alt={`${product.name} — ${product.categoryLabel}`}
          width={960}
          height={1200}
          loading="lazy"
          decoding="async"
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageLoaded(true)}
          className={`h-full w-full object-contain object-center motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:scale-[1.03] ${
            imageLoaded ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Código y etiquetas sobre la fotografía */}
        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-2">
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

      {/* Cuerpo editorial compacto y centrado (Título 26px, Texto 16px, Precio 24px) */}
      <div className="flex flex-1 flex-col items-center justify-between w-full px-1.5 pt-2 pb-1 gap-1.5">
        <div className="space-y-0.5 w-full">
          <h4 className="font-display font-normal text-[26px] uppercase tracking-wide text-card-foreground leading-[1.08]">
            {product.name}
          </h4>
          <p className="text-[16px] text-card-muted leading-[1.25] line-clamp-2">
            {product.description}
          </p>
        </div>

        {/* Precio + selector Simple/Doble y controles de pedido (solo admin/desarrollador) */}
        <div className="w-full pt-1.5 border-t border-card-border space-y-2">
          {hasVariants ? (
            onAddToCart ? (
              <div className="space-y-1">
                <div
                  role="group"
                  aria-label={`Tamaño de ${product.name}`}
                  className="inline-flex p-0.5 rounded-full bg-obsidian-100 border border-card-border"
                >
                  {product.variants.map((variant, idx) => {
                    const isSelected = idx === selectedVariantIdx;
                    return (
                      <button
                        key={variant.label}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedVariantIdx(idx)}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-obsidian-950 text-oak-300"
                            : "text-card-muted hover:text-card-foreground"
                        }`}
                      >
                        {variant.label}
                      </button>
                    );
                  })}
                </div>
                <span className="block text-[24px] font-bold text-oak-700 tabular-nums leading-none">
                  {displayPrice}
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5">
                {product.variants.map((variant) => (
                  <div
                    key={variant.label}
                    className="inline-flex items-baseline gap-1"
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-card-muted">
                      {variant.label}
                    </span>
                    <span className="text-[24px] font-bold text-oak-700 tabular-nums leading-none">
                      {variant.price}
                    </span>
                  </div>
                ))}
              </div>
            )
          ) : (
            <span className="block text-[24px] font-bold text-card-foreground tabular-nums leading-none tracking-tight">
              {displayPrice}
            </span>
          )}

          {/* Selector de cantidad + Botón Agregar (solo Administrador y Desarrollador) */}
          {onAddToCart && (
            <div className="flex items-center gap-1.5 w-full">
              <div
                className="inline-flex items-center rounded-xl bg-obsidian-100 border border-card-border h-10 shrink-0"
                role="group"
                aria-label={`Cantidad de ${product.name}`}
              >
                <button
                  type="button"
                  aria-label={`Disminuir cantidad de ${product.name}`}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-full flex items-center justify-center text-card-foreground hover:bg-obsidian-200 rounded-l-xl font-bold text-sm cursor-pointer"
                >
                  −
                </button>
                <span className="w-7 text-center text-sm font-bold tabular-nums text-card-foreground">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label={`Aumentar cantidad de ${product.name}`}
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="w-8 h-full flex items-center justify-center text-card-foreground hover:bg-obsidian-200 rounded-r-xl font-bold text-sm cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`flex-1 h-10 px-3 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  justAdded
                    ? "bg-matcha-800 text-white"
                    : "bg-obsidian-950 hover:bg-oak-700 text-obsidian-50"
                }`}
              >
                {justAdded ? "¡Agregado!" : "Agregar"}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
