import { useState } from "react";
import { menuCategories, products } from "../data/products";
import { CategorySelector } from "./CategorySelector";
import { MenuToolbar } from "./MenuToolbar";
import { ProductCard } from "./ProductCard";
import { ProductListItem } from "./ProductListItem";

const CATEGORY_COUNTS = {
  todos: products.length,
  ...Object.fromEntries(
    menuCategories.map((cat) => [
      cat.id,
      products.filter((p) => p.category === cat.id).length,
    ])
  ),
};

function matchesProduct(item, activeCategory, onlyVegan, normalizedQuery) {
  if (activeCategory !== "todos" && item.category !== activeCategory) {
    return false;
  }
  if (onlyVegan && !item.tags?.some((t) => t.toLowerCase() === "vegano")) {
    return false;
  }
  if (!normalizedQuery) return true;

  const searchable = `${item.name} ${item.description} ${item.categoryLabel} ${(item.tags || []).join(" ")}`.toLowerCase();
  return searchable.includes(normalizedQuery);
}

function CategoryGroup({ category, items, viewMode }) {
  return (
    <div className="space-y-6 menu-category-group">
      {/* Cabecera de categoría */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-border/80">
        <div>
          <span className="font-subtitle text-sm tracking-widest text-primary uppercase">
            {category.code}
          </span>
          <h3 className="text-2xl sm:text-3xl font-display font-normal text-foreground tracking-wide uppercase mt-0.5">
            {category.label}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            {category.subtitle}
          </p>
        </div>
        <span className="text-xs font-medium text-muted-foreground tabular-nums shrink-0">
          {items.length} {items.length === 1 ? "opción" : "opciones"}
        </span>
      </div>

      {viewMode === "list" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {items.map((product) => (
            <ProductListItem
              key={product.id}
              product={product}
              showThumbnail
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function MenuSection() {
  const [activeCategory, setActiveCategory] = useState("todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyVegan, setOnlyVegan] = useState(false);
  const [viewMode, setViewMode] = useState("cards");

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((item) =>
    matchesProduct(item, activeCategory, onlyVegan, normalizedQuery)
  );

  const targetCategories =
    activeCategory === "todos"
      ? menuCategories
      : menuCategories.filter((cat) => cat.id === activeCategory);

  const groupedCategories = targetCategories
    .map((category) => ({
      category,
      items: filteredProducts.filter((p) => p.category === category.id),
    }))
    .filter((group) => group.items.length > 0);

  const hasActiveFilters = normalizedQuery !== "" || onlyVegan || activeCategory !== "todos";

  const resetFilters = () => {
    setActiveCategory("todos");
    setSearchQuery("");
    setOnlyVegan(false);
  };

  return (
    <section id="menu" aria-labelledby="menu-heading" className="py-20 sm:py-28 relative bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-12">
          <span className="font-subtitle text-sm sm:text-base tracking-widest text-primary uppercase block mb-2">
            Menú Terránea
          </span>
          <h2
            id="menu-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-display font-normal text-foreground tracking-wide uppercase"
          >
            Nuestra Carta de Barra y Bollería
          </h2>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            Mocktails de especialidad, bebidas calientes, preparaciones frías y bollería artesanal preparada a diario.
          </p>
        </div>

        {/* Barra de controles */}
        <MenuToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onlyVegan={onlyVegan}
          onToggleVegan={() => setOnlyVegan((prev) => !prev)}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Selector de categorías (carrusel visual <= 740px / pills > 740px) */}
        <CategorySelector
          categories={menuCategories}
          counts={CATEGORY_COUNTS}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />

        {/* Contenido del menú o estado vacío */}
        {groupedCategories.length === 0 ? (
          <div
            role="status"
            className="rounded-2xl border border-border bg-surface py-14 px-6 text-center max-w-lg mx-auto"
          >
            <svg
              className="w-10 h-10 mx-auto text-primary/80 mb-3"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <h3 className="font-display font-normal text-2xl uppercase tracking-wide text-foreground">
              No encontramos opciones con ese filtro
            </h3>
            <p className="text-sm text-muted-foreground mt-1.5">
              Prueba buscando otro ingrediente o limpia los filtros para ver toda la carta.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 min-h-[44px] px-5 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground text-sm font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
              >
                Ver toda la carta
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-14 sm:space-y-16">
            {groupedCategories.map(({ category, items }) => (
              <CategoryGroup
                key={category.id}
                category={category}
                items={items}
                viewMode={viewMode}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
