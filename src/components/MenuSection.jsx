import { useEffect, useState } from "react";
import { menuCategories, products as fallbackProducts } from "../data/products";
import { subscribeMenuItems } from "../services/menuService";
import { evaluateCustomerPremium } from "../services/premiumService";
import { findMatchingLoyaltyCustomers } from "../utils/orderUtils";
import { CategorySelector } from "./CategorySelector";
import { MenuToolbar } from "./MenuToolbar";
import { ProductCard } from "./ProductCard";
import { ProductListItem } from "./ProductListItem";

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

function CategoryGroup({ category, items, viewMode, showCode, onAddToCart }) {
  return (
    <div className="space-y-4 sm:space-y-5 menu-category-group">
      {/* Cabecera de categoría */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2.5 border-b border-border/80">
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
              showCode={showCode}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              showCode={showCode}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function MenuSection({
  canManageOrders = false,
  customerTabs = [],
  loyaltyCustomers = [],
  premiumSettings,
  itemCountsByDestination,
  activeDestination,
  onChangeDestination,
  onCreateCustomerTab,
  onRemoveCustomerTab,
  pendingItemSummary = "",
  onCancelPendingItem,
  onAddToCart,
  totalCartItems = 0,
  onOpenCart,
}) {
  const [items, setItems] = useState(fallbackProducts);
  const [activeCategory, setActiveCategory] = useState("todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyVegan, setOnlyVegan] = useState(false);
  const [viewMode, setViewMode] = useState("cards");
  const [newCustomerName, setNewCustomerName] = useState("");

  const matchingClubMembers = findMatchingLoyaltyCustomers(
    loyaltyCustomers,
    newCustomerName
  );

  const handleSubmitCustomer = (event) => {
    event.preventDefault();
    const trimmed = newCustomerName.trim();
    if (!trimmed || !onCreateCustomerTab) return;
    onCreateCustomerTab(trimmed);
    setNewCustomerName("");
  };

  const handleSelectClubMember = (member) => {
    if (!onCreateCustomerTab) return;
    onCreateCustomerTab({ name: member.name, loyaltyCustomer: member });
    setNewCustomerName("");
  };

  useEffect(() => {
    const unsubscribe = subscribeMenuItems({
      includeInactive: false,
      useFallbackOnEmpty: true,
      onData: (liveItems) => {
        setItems(liveItems);
      },
    });
    return () => unsubscribe();
  }, []);

  const categoryCounts = {
    todos: items.length,
    ...Object.fromEntries(
      menuCategories.map((cat) => [
        cat.id,
        items.filter((p) => p.category === cat.id).length,
      ])
    ),
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = items.filter((item) =>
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
    <section id="menu" aria-labelledby="menu-heading" className="py-10 sm:py-14 relative bg-background border-t border-border/50 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <div className="max-w-3xl mx-auto text-center mb-6 sm:mb-8">
          <span className="font-subtitle text-sm sm:text-base tracking-widest text-primary uppercase block mb-1.5">
            Menú Terránea
          </span>
          <h2
            id="menu-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-display font-normal text-foreground tracking-wide uppercase"
          >
            Nuestra Carta de Barra y Bollería
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-muted-foreground leading-relaxed">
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

        {/* Pestañas dinámicas por Nombre de Cliente (solo Administrador y Desarrollador) */}
        {canManageOrders && (
          <div className="mb-5 rounded-2xl bg-surface border border-border p-3.5 sm:p-4 space-y-3">
            {pendingItemSummary && (
              <div
                role="status"
                className="rounded-xl bg-primary/15 border border-primary/50 px-3.5 py-2 flex items-center justify-between gap-3 text-xs sm:text-sm text-foreground"
              >
                <span>
                  Ingresa el nombre del cliente para asignarle:{" "}
                  <strong className="text-primary">{pendingItemSummary}</strong>
                </span>
                {onCancelPendingItem && (
                  <button
                    type="button"
                    onClick={onCancelPendingItem}
                    className="text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <form
                onSubmit={handleSubmitCustomer}
                className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1"
              >
                <label
                  htmlFor="customer-tab-name-input"
                  className="font-subtitle text-xs uppercase tracking-widest text-primary shrink-0"
                >
                  Pedido para:
                </label>
                <div className="flex items-center gap-2 flex-1 max-w-md">
                  <input
                    id="customer-tab-name-input"
                    type="text"
                    maxLength={50}
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    placeholder="Nombre o socio Club (ej: Camila / TERR-...)..."
                    className="flex-1 min-h-10 px-3.5 py-1.5 rounded-full bg-input border border-border text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  />
                  <button
                    type="submit"
                    disabled={!newCustomerName.trim()}
                    className="min-h-10 px-4 py-1.5 rounded-full bg-primary hover:bg-primary-hover disabled:opacity-45 text-primary-foreground text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
                  >
                    + Cliente
                  </button>
                </div>
              </form>

              <button
                type="button"
                onClick={onOpenCart}
                className="min-h-10.5 inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-surface-elevated border border-primary/60 hover:bg-muted text-xs sm:text-sm font-bold text-primary cursor-pointer shrink-0"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                Ver Pedidos ({totalCartItems})
              </button>
            </div>

            {matchingClubMembers.length > 0 && (
              <div className="rounded-xl bg-surface-elevated border border-primary/40 p-2.5 space-y-1.5">
                <span className="block text-[12px] font-semibold uppercase tracking-wider text-primary">
                  Socios Club Terránea encontrados (clic para vincular consumo):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {matchingClubMembers.map((member) => {
                    const isPrem = evaluateCustomerPremium(
                      member,
                      premiumSettings
                    ).isPremium;
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => handleSelectClubMember(member)}
                        className="min-h-8 px-3 py-1 rounded-full bg-background border border-border hover:border-primary text-xs font-semibold text-foreground inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span className="text-primary">★</span>
                        <span>{member.name}</span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          ({member.cardCode})
                        </span>
                        {isPrem && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-primary/20 text-primary border border-primary/40">
                            Premium
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {customerTabs.length > 0 && (
              <div className="pt-2.5 border-t border-border/60 flex flex-wrap items-center gap-1.5">
                <span className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mr-1">
                  Clientes activos:
                </span>
                <div
                  role="group"
                  aria-label="Seleccionar cliente activo"
                  className="flex flex-wrap gap-1.5"
                >
                  {customerTabs.map((tab) => {
                    const isSelected = activeDestination === tab.id;
                    const itemCount = itemCountsByDestination?.get(tab.id) || 0;
                    return (
                      <div
                        key={tab.id}
                        className={`inline-flex items-center rounded-full border transition-colors ${
                          isSelected
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-surface-elevated border-border text-foreground/85 hover:border-primary/60"
                        }`}
                      >
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => onChangeDestination(tab.id)}
                          className="min-h-9 px-3.5 py-1 text-xs sm:text-sm font-bold cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {tab.loyaltyCardCode ? `★ ${tab.label}` : tab.label}
                          {itemCount > 0 && (
                            <span className="ml-1.5 tabular-nums opacity-85">
                              ({itemCount})
                            </span>
                          )}
                        </button>
                        {itemCount === 0 && onRemoveCustomerTab && (
                          <button
                            type="button"
                            onClick={() => onRemoveCustomerTab(tab.id)}
                            aria-label={`Cerrar pestaña vacía de ${tab.label}`}
                            className={`pr-2.5 pl-0.5 min-h-9 flex items-center justify-center text-xs cursor-pointer ${
                              isSelected
                                ? "text-primary-foreground/80 hover:text-primary-foreground"
                                : "text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Selector de categorías (carrusel visual <= 740px / pills > 740px) */}
        <CategorySelector
          categories={menuCategories}
          counts={categoryCounts}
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
                className="mt-5 min-h-11 px-5 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground text-sm font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
              >
                Ver toda la carta
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-9 sm:space-y-11">
            {groupedCategories.map(({ category, items: groupItems }) => (
              <CategoryGroup
                key={category.id}
                category={category}
                items={groupItems}
                viewMode={viewMode}
                showCode={canManageOrders}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
