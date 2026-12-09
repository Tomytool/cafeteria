export function Hero() {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28 bg-background">
      {/* Luz cálida sutil inspirada en la barra de madera */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[360px] bg-primary/8 rounded-full blur-[140px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Columna de texto Hero */}
          <div className="lg:col-span-7 text-center lg:text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-elevated border border-border text-primary font-subtitle text-sm tracking-widest uppercase">
              <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
              Coffee Bar &amp; Ceramics
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-normal text-foreground tracking-wide leading-[1.12]">
              El Arte del Café de Especialidad en Cada Taza
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed font-light">
              En <strong className="text-primary font-medium">TERRÁNEA COFFEE BAR</strong> seleccionamos granos de origen ético, mocktails de autor y bollería artesanal servidos en cerámica hecha a mano.
            </p>

            {/* Botones de acción principales */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <a
                href="#menu"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-center tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Ver Carta de Cafés
              </a>
              <a
                href="#/fidelizacion"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-surface-elevated hover:bg-obsidian-700 border border-border hover:border-primary/60 text-foreground font-semibold text-center tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Tarjeta de Fidelización
              </a>
            </div>

            {/* Insignias de confianza */}
            <div className="pt-8 border-t border-border/80 grid grid-cols-3 gap-4 text-center lg:text-left">
              <div>
                <span className="block font-brand font-bold text-xl sm:text-2xl text-primary tabular-nums">100%</span>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Arábica de Altura</span>
              </div>
              <div>
                <span className="block font-brand font-bold text-xl sm:text-2xl text-primary tabular-nums">86+</span>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Puntaje SCA</span>
              </div>
              <div>
                <span className="block font-brand font-bold text-xl sm:text-2xl text-primary">Semanal</span>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Tueste Local Fresco</span>
              </div>
            </div>
          </div>

          {/* Columna visual Hero */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl border border-border group bg-surface">
                <img
                  src="./hero-barista.webp"
                  alt="Mocktails de autor sobre la barra de madera en Terránea Coffee Bar"
                  width={682}
                  height={1024}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full aspect-[3/4] max-h-[540px] object-cover object-center motion-safe:group-hover:scale-105 motion-safe:transition-transform motion-safe:duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-85" />


              </div>

              <div
                className="absolute -top-3.5 -right-3.5 w-full h-full rounded-3xl border border-primary/25 -z-0 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
