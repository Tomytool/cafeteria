import { useState } from "react";
import { parseClpPrice } from "../utils/orderUtils";

export function ProductListItem({
  product,
  showThumbnail = false,
  showCode = false,
  onAddToCart,
}) {
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
  const activeVariant = hasVariants
    ? product.variants[selectedVariantIdx] ?? product.variants[0]
    : null;
  const displayPrice = activeVariant ? activeVariant.price : product.price;

  const handleAdd = () => {
    if (!onAddToCart) return;
    onAddToCart({
      product,
      variantLabel: activeVariant?.label || "",
      unitPrice: parseClpPrice(displayPrice),
      displayPrice,
      quantity,
    });
    setQuantity(1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="group w-full min-h-17 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-surface hover:bg-surface-elevated border border-border/80 hover:border-primary/70 text-left transition-colors duration-200">
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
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
        ) : showCode ? (
          <span className="w-9 h-9 rounded-lg bg-surface-elevated border border-border flex items-center justify-center text-xs font-mono font-semibold text-primary shrink-0">
            {product.code}
          </span>
        ) : null}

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
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[12px] font-medium border ${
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
          {hasVariants && onAddToCart && (
            <div className="mt-1.5 inline-flex gap-1">
              {product.variants.map((variant, idx) => (
                <button
                  key={variant.label}
                  type="button"
                  aria-pressed={idx === selectedVariantIdx}
                  onClick={() => setSelectedVariantIdx(idx)}
                  className={`px-2 py-0.5 rounded-full text-[12px] font-semibold border cursor-pointer ${
                    idx === selectedVariantIdx
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-surface-elevated text-muted-foreground border-border"
                  }`}
                >
                  {variant.label} ({variant.price})
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
        {hasVariants && !onAddToCart ? (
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
          <span className="font-bold text-base text-primary tabular-nums whitespace-nowrap">
            {displayPrice}
          </span>
        )}

        {onAddToCart && (
          <>
            <div className="inline-flex items-center rounded-xl bg-surface-elevated border border-border h-9">
              <button
                type="button"
                aria-label={`Disminuir cantidad de ${product.name}`}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-7 h-full flex items-center justify-center text-foreground hover:bg-obsidian-700 rounded-l-xl font-bold cursor-pointer"
              >
                −
              </button>
              <span className="w-6 text-center text-xs font-bold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label={`Aumentar cantidad de ${product.name}`}
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="w-7 h-full flex items-center justify-center text-foreground hover:bg-obsidian-700 rounded-r-xl font-bold cursor-pointer"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`h-9 px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                justAdded
                  ? "bg-matcha-800 text-white"
                  : "bg-primary hover:bg-primary-hover text-primary-foreground"
              }`}
            >
              {justAdded ? "¡Listo!" : "Agregar"}
            </button>
          </>
        )}
      </div>
    </article>
  );
}
