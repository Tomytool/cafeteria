export function RoastingSection() {
  return (
    <section id="nosotros" className="py-20 sm:py-28 bg-surface border-y border-border/80 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Bloque Historia, Ubicación y Mapa */}
        <div className="rounded-3xl bg-background border border-border p-6 sm:p-10 lg:p-12 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="font-subtitle text-sm tracking-widest text-primary uppercase block">
                Terránea · Villa Alemana
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-normal text-foreground tracking-wide uppercase">
                Cafetería de especialidad a pasos del centro de Villa Alemana
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-light">
                A solo unos pasos del centro de Villa Alemana te espera nuestra mejor selección de cafés de especialidad. En barra preparamos desde extracciones de espresso y lattes calientes o fríos hasta mocktails de autor, té matcha japonés y bollería artesanal, en un espacio rodeado de cerámica hecha a mano.
              </p>
              <div className="pt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                  Café de Especialidad en Barra
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                  Mocktails de Autor &amp; Matcha
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                  Bollería Artesanal &amp; Cerámica
                </span>
              </div>
            </div>
            <div className="lg:col-span-5 rounded-2xl overflow-hidden shadow-lg border border-border">
              <img
                src="./roasting-cafe.webp"
                alt="Interior del local Terránea Coffee Bar and Ceramics con barra y estantería de cerámicas"
                width={765}
                height={1020}
                loading="lazy"
                decoding="async"
                className="w-full h-80 sm:h-96 object-cover object-[50%_42%] motion-safe:hover:scale-105 motion-safe:transition-transform motion-safe:duration-500"
              />
            </div>
          </div>

          {/* Mapa de ubicación (Google Maps) */}
          <div className="pt-8 border-t border-border/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="font-subtitle text-sm tracking-widest text-primary uppercase inline-flex items-center gap-1.5">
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
                    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  Cómo llegar
                </span>
                <h3 className="text-xl sm:text-2xl font-display font-normal text-foreground tracking-wide uppercase mt-1">
                  Encuéntranos en Villa Alemana
                </h3>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=TERR%C3%81NEA+COFFEE+BAR+Villa+Alemana"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-surface-elevated hover:bg-obsidian-700 border border-border hover:border-primary/70 text-xs sm:text-sm font-semibold text-foreground transition-colors self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Abrir en Google Maps
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 3h6v6" />
                  <path d="M10 14 21 3" />
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                </svg>
              </a>
            </div>

            <div className="w-full h-[320px] sm:h-[380px] rounded-2xl overflow-hidden border border-border bg-surface-elevated">
              <iframe
                title="Mapa de ubicación de Terránea Coffee Bar en Villa Alemana"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3344.773408451677!2d-71.37581879999999!3d-33.0360997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9689d7005b5bae09%3A0xe068ad0cf5864c2b!2sTERR%C3%81NEA%20COFFEE%20BAR!5e0!3m2!1ses-419!2scl!4v1796183656749!5m2!1ses-419!2scl"
                width="600"
                height="450"
                className="w-full h-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
