import { useRef } from "react";

const CATEGORY_IMAGES = new Map([
  ["todos", "./hero-barista.webp"],
  ["mocktails", "./menu/mocktails/super-tonic.webp"],
  ["bebidas-calientes", "./menu/bebidas-calientes/cappuccino.webp"],
  ["bebidas-frias", "./menu/bebidas-frias/iced-latte.webp"],
  ["comida", "./menu/comida/pan-de-chocolate.webp"],
]);

const buildSlides = (categories, counts) => [
  {
    id: "todos",
    label: "Todos",
    count: counts.todos,
    image: CATEGORY_IMAGES.get("todos"),
  },
  ...categories.map(({ id, label }) => ({
    id,
    label,
    count: counts[id] ?? 0,
    image: CATEGORY_IMAGES.get(id),
  })),
];

export function CategorySelector({ categories, counts, activeCategory, onSelectCategory }) {
  const trackRef = useRef(undefined);
  const slideRefs = useRef(new Map());
  const scrollTimerRef = useRef(undefined);

  const slides = buildSlides(categories, counts);
  const activeIndex = Math.max(
    0,
    slides.findIndex(({ id }) => id === activeCategory)
  );

  const selectAndCenter = (id) => {
    onSelectCategory(id);
    const slideEl = slideRefs.current.get(id);
    slideEl?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  const stepCategory = (delta) => {
    const nextIndex = (activeIndex + delta + slides.length) % slides.length;
    selectAndCenter(slides[nextIndex].id);
  };

  const syncClosestSlide = () => {
    const track = trackRef.current;
    if (!track) return;

    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let closestId = activeCategory;
    let minDistance = Infinity;

    for (const { id } of slides) {
      const el = slideRefs.current.get(id);
      if (!el) continue;
      const elCenter = el.offsetLeft + el.offsetWidth / 2;
      const distance = Math.abs(elCenter - trackCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestId = id;
      }
    }

    if (closestId !== activeCategory) {
      onSelectCategory(closestId);
    }
  };

  const handleTrackScroll = () => {
    if (scrollTimerRef.current !== undefined) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(syncClosestSlide, 120);
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepCategory(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepCategory(-1);
    }
  };

  return (
    <div className="mb-6 sm:mb-7 md:sticky md:top-20 md:z-30 md:bg-background/95 md:backdrop-blur-md md:py-2.5 md:-mx-2 md:px-2 md:border-b md:border-border/40">
      {/* Carrusel visual de categorías para pantallas <= 740px */}
      <div
        className="category-carousel-mobile -mx-4"
        aria-roledescription="carrusel"
        aria-label="Selector visual de categorías del menú"
      >
        <div
          ref={trackRef}
          role="tablist"
          aria-label="Categorías del menú"
          onScroll={handleTrackScroll}
          onKeyDown={handleKeyDown}
          className="carousel-track flex items-center gap-3 overflow-x-auto px-[14%] py-2"
        >
          {slides.map(({ id, label, count, image }) => {
            const isSelected = activeCategory === id;
            return (
              <button
                key={id}
                ref={(node) => {
                  if (node) slideRefs.current.set(id, node);
                  else slideRefs.current.delete(id);
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => selectAndCenter(id)}
                className={`carousel-slide relative shrink-0 w-[72%] max-w-65 aspect-16/10 rounded-2xl overflow-hidden border text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                  isSelected
                    ? "carousel-slide-active border-primary ring-1 ring-primary/60 shadow-lg shadow-black/50"
                    : "carousel-slide-inactive border-border"
                }`}
              >
                <img
                  src={image}
                  alt=""
                  aria-hidden="true"
                  width={320}
                  height={200}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div
                  className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-black/10"
                  aria-hidden="true"
                />

                {/* Badge de conteo */}
                <span
                  className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums backdrop-blur-sm ${
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-black/70 text-foreground border border-foreground/15"
                  }`}
                >
                  {count}
                </span>

                {/* Etiqueta de categoría */}
                <div className="absolute inset-x-0 bottom-0 p-3.5">
                  <span className="font-display font-normal text-lg uppercase tracking-wide text-foreground block leading-tight">
                    {label}
                  </span>
                  <span className="text-[11px] text-primary font-medium">
                    {isSelected ? "Mostrando ahora" : "Toca para filtrar"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Controles y paginación del carrusel */}
        <div className="mt-3 px-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => stepCategory(-1)}
            aria-label="Categoría anterior"
            className="min-w-11 min-h-11 rounded-full bg-surface-elevated border border-border hover:border-primary/70 text-foreground flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <div className="flex items-center gap-1.5" role="group" aria-label="Indicadores de categoría">
            {slides.map(({ id, label }) => {
              const isSelected = activeCategory === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectAndCenter(id)}
                  aria-label={`Filtrar por ${label}`}
                  aria-pressed={isSelected}
                  className="min-w-6 min-h-9 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
                >
                  <span
                    className={`block h-2 rounded-full transition-all duration-150 ease-out ${
                      isSelected ? "w-6 bg-primary" : "w-2 bg-obsidian-700"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => stepCategory(1)}
            aria-label="Categoría siguiente"
            className="min-w-11 min-h-11 rounded-full bg-surface-elevated border border-border hover:border-primary/70 text-foreground flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Pestañas clásicas para pantallas > 740px */}
      <div
        role="tablist"
        aria-label="Categorías del menú"
        className="category-pills-desktop flex-wrap items-center gap-2"
      >
        {slides.map(({ id, label, count }) => {
          const isSelected = activeCategory === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectCategory(id)}
              className={`min-h-11 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isSelected
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface-elevated text-foreground/85 hover:bg-muted border border-border"
              }`}
            >
              {label} <span className="opacity-75 tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
