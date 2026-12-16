import { useEffect } from "react";

export function AnimatedSuccessPopup({
  isOpen,
  title = "¡Acción Completada!",
  message,
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(onClose, 3500);
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="animated-success-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div className="animate-popup-in relative w-full max-w-sm overflow-hidden rounded-2xl bg-surface border border-matcha-500/50 p-6 text-center shadow-2xl space-y-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar aviso"
          className="absolute top-3 right-3 min-w-9 min-h-9 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-surface-elevated cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>

        <div className="w-12 h-12 mx-auto rounded-full bg-matcha-950 border border-matcha-500/60 text-matcha-300 flex items-center justify-center">
          <svg
            className="w-6 h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>

        <div className="space-y-1">
          <h4
            id="animated-success-popup-title"
            className="font-display text-xl uppercase tracking-wide text-foreground"
          >
            {title}
          </h4>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {message}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-10 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground text-xs sm:text-sm font-bold transition-colors cursor-pointer"
        >
          Entendido
        </button>

        {/* Barra de progreso para cierre automático */}
        <div
          className="animate-progress-shrink absolute bottom-0 left-0 right-0 h-1 bg-matcha-500"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
