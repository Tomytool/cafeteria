import { useEffect, useState } from "react";
import {
  DEFAULT_BUSINESS_HOURS,
  HOURS_DAYS,
  subscribeBusinessHours,
} from "../services/hoursService";

export function Footer({ canAccessAdmin = false }) {
  const [hours, setHours] = useState(DEFAULT_BUSINESS_HOURS);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeBusinessHours(setHours);
    return () => unsubscribe();
  }, []);

  const handleSubscribe = async (event) => {
    event.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) return;

    setError("");
    setSubmitting(true);

    try {
      const response = await fetch(
        "https://formsubmit.co/ajax/terranea.cl@gmail.com",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email: cleanEmail,
            _subject: "Nueva suscripción al Club de Café — Terránea",
            _template: "table",
            origen: "Formulario Club de Café (Footer Web)",
          }),
        }
      );

      if (!response.ok) {
        throw new Error("No se pudo enviar la suscripción.");
      }

      setSubscribed(true);
      setEmail("");
    } catch {
      setError(
        "No pudimos enviar tu correo ahora. Intenta nuevamente o escríbenos directo a terranea.cl@gmail.com."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer id="contacto" className="bg-background-deep border-t border-border pt-10 pb-8 text-foreground scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-border/70">
          {/* Marca */}
          <div className="space-y-4">
            <a
              href="#"
              aria-label="Terránea Coffee Bar and Ceramics — Volver arriba"
              className="inline-block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img
                src="./logo-terranea.svg"
                alt="Terránea Coffee Bar and Ceramics"
                width={96}
                height={88}
                loading="lazy"
                className="theme-logo h-20 sm:h-24 w-auto object-contain select-none"
              />
            </a>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Café de especialidad, mocktails de autor, bollería artesanal y cerámica en un espacio pensado para la pausa.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://www.instagram.com/terranea_coffeebar/"
                aria-label="Visítanos en Instagram"
                className="w-11 h-11 rounded-full bg-surface-elevated border border-border hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors flex items-center justify-center text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              {/* <a
                href="#contacto"
                aria-label="Visítanos en Facebook"
                className="w-11 h-11 rounded-full bg-surface-elevated border border-border hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors flex items-center justify-center text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="https://wa.me/56932360880"
                aria-label="Escríbenos por WhatsApp"
                className="w-11 h-11 rounded-full bg-surface-elevated border border-border hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors flex items-center justify-center text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                </svg>
              </a> */}
            </div>
          </div>

          {/* Horarios */}
          <div>
            <h4 className="font-subtitle font-normal text-base uppercase tracking-widest text-primary mb-4">
              Horario de Atención
            </h4>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              {HOURS_DAYS.map((day) => {
                const entry = hours[day.key];
                if (!entry || entry.visible === false) return null;
                return (
                  <li key={day.key} className="flex justify-between gap-2">
                    <span>{day.label}:</span>
                    <strong className="text-foreground tabular-nums">
                      {entry.hours}
                    </strong>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Ubicación & Contacto */}
          <div>
            <h4 className="font-subtitle font-normal text-base uppercase tracking-widest text-primary mb-4">
              Visítanos
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              A pasos del centro de Villa Alemana
              <br />
              Región de Valparaíso, Chile.
            </p>
            <p className="text-xs text-muted-foreground mt-3 space-y-1">
              <span className="block">
                <strong className="text-foreground">Contacto:</strong> terranea.cl@gmail.com
              </span>
              <span className="block">
                <strong className="text-foreground">WhatsApp:</strong> +56 9 3236 0880
              </span>
            </p>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-subtitle font-normal text-base uppercase tracking-widest text-primary mb-4">
              Club de Café
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">
              Recibe avisos sobre la llegada de nuevos orígenes y catas mensuales gratuitas.
            </p>
            {subscribed ? (
              <p
                role="status"
                className="text-xs text-matcha-300 bg-matcha-950 border border-matcha-500/50 rounded-xl px-3.5 py-2.5"
              >
                ¡Te sumaste al Club de Café! Pronto recibirás novedades de nuestros tuestes.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex gap-2">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Correo electrónico
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Tu correo..."
                    className="w-full min-h-11 px-3 py-2 rounded-xl bg-input border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-ring"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-11 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-primary-foreground text-xs font-bold transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
                  >
                    {submitting ? "Enviando..." : "Unirme"}
                  </button>
                </div>
                {error && (
                  <p role="alert" className="text-[11px] text-red-300">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
          <p>© {new Date().getFullYear()} TERRÁNEA COFFEE BAR AND CERAMICS. Todos los derechos reservados.</p>
          <div className="flex gap-6">
            <a href="#contacto" className="hover:text-primary transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Términos del Servicio
            </a>
            <a href="#contacto" className="hover:text-primary transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Privacidad
            </a>
            <a href="#/nosotros" className="hover:text-primary transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Sostenibilidad
            </a>
            {canAccessAdmin && (
              <a href="#/admin" className="hover:text-primary transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Admin
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
