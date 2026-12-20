import { useEffect, useState } from "react";
import { setCustomerManualPremium } from "../../services/loyaltyService";
import { evaluateCustomerPremium } from "../../services/premiumService";
import { getCustomerSalesHistory } from "../../services/salesService";
import { formatClpPrice } from "../../utils/orderUtils";

export function CustomerHistoryModal({
  customer,
  premiumSettings,
  isDeveloper = false,
  onClose,
}) {
  const [historyState, setHistoryState] = useState({
    loading: true,
    sales: [],
    topProducts: [],
    error: "",
  });
  const [togglingVip, setTogglingVip] = useState(false);

  useEffect(() => {
    let active = true;

    getCustomerSalesHistory(customer.id)
      .then(({ sales, topProducts }) => {
        if (!active) return;
        setHistoryState({ loading: false, sales, topProducts, error: "" });
      })
      .catch((err) => {
        if (!active) return;
        setHistoryState({
          loading: false,
          sales: [],
          topProducts: [],
          error:
            err?.message || "No se pudo cargar el historial de este cliente.",
        });
      });

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      active = false;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [customer.id, onClose]);

  const premiumEval = evaluateCustomerPremium(customer, premiumSettings);
  const sumFromSales = historyState.sales.reduce(
    (sum, s) => sum + (Number(s.total) || 0),
    0
  );
  const totalHistoricalSpent = Math.max(
    Number(customer.totalSpent) || 0,
    sumFromSales
  );
  const salesCount = Math.max(
    Number(customer.salesCount) || 0,
    historyState.sales.length
  );
  const averageTicket =
    salesCount > 0 ? Math.round(totalHistoricalSpent / salesCount) : 0;

  const handleToggleManualVip = async () => {
    setTogglingVip(true);
    try {
      await setCustomerManualPremium(customer.id, !customer.manualPremium);
    } catch {
      // El error se refleja si no hay permisos
    } finally {
      setTogglingVip(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-history-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
    >
      <div className="animate-popup-in relative w-full max-w-2xl max-h-[88dvh] flex flex-col rounded-3xl bg-surface border border-border text-foreground shadow-2xl overflow-hidden">
        {/* Cabecera */}
        <div className="p-5 sm:p-6 border-b border-border flex items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-surface-elevated border border-border font-mono text-xs text-primary font-semibold">
                {customer.cardCode}
              </span>
              {premiumEval.isPremium && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-primary/20 border border-primary/50 text-primary">
                  ★ Cliente Premium
                  {premiumEval.reason === "manual" ? " (VIP Manual)" : ""}
                </span>
              )}
            </div>
            <h3
              id="customer-history-modal-title"
              className="font-display text-2xl uppercase tracking-wide text-foreground truncate"
            >
              {customer.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              {customer.email}
              {customer.phone ? ` · ${customer.phone}` : ""}
            </p>
            {premiumEval.isPremium && premiumSettings?.benefitLabel && (
              <p className="text-xs font-semibold text-primary">
                Beneficio interno: {premiumSettings.benefitLabel}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isDeveloper && (
              <button
                type="button"
                disabled={togglingVip}
                onClick={handleToggleManualVip}
                className={`min-h-9 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                  customer.manualPremium
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-surface-elevated border-border text-foreground hover:border-primary/60"
                }`}
              >
                {customer.manualPremium ? "★ VIP Manual" : "+ VIP Manual"}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar historial"
              className="min-w-10 min-h-10 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-surface-elevated cursor-pointer"
            >
              <svg
                className="w-5 h-5"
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
          </div>
        </div>

        {/* Contenido desplazable */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-surface-elevated border border-border p-3.5">
              <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
                Gasto Histórico
              </span>
              <strong className="font-display text-xl text-primary tabular-nums">
                {formatClpPrice(totalHistoricalSpent)}
              </strong>
            </div>
            <div className="rounded-2xl bg-surface-elevated border border-border p-3.5">
              <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
                Compras en Caja
              </span>
              <strong className="font-display text-xl text-foreground tabular-nums">
                {salesCount}
              </strong>
            </div>
            <div className="rounded-2xl bg-surface-elevated border border-border p-3.5">
              <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
                Ticket Promedio
              </span>
              <strong className="font-display text-xl text-foreground tabular-nums">
                {formatClpPrice(averageTicket)}
              </strong>
            </div>
            <div className="rounded-2xl bg-surface-elevated border border-border p-3.5">
              <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
                {premiumSettings?.evaluationMode === "rolling_days"
                  ? `Últimos ${premiumSettings.windowDays} días`
                  : "Pedidos Sellados"}
              </span>
              <strong className="font-display text-xl text-foreground tabular-nums">
                {premiumSettings?.evaluationMode === "rolling_days"
                  ? `${premiumEval.evaluatedOrders} · ${formatClpPrice(premiumEval.evaluatedSpent)}`
                  : customer.totalOrders || 0}
              </strong>
            </div>
          </div>

          {/* Productos favoritos */}
          {historyState.topProducts.length > 0 && (
            <div className="rounded-2xl bg-surface-elevated border border-border p-4 space-y-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-primary">
                Productos más consumidos
              </span>
              <div className="flex flex-wrap gap-2">
                {historyState.topProducts.map((prod) => (
                  <span
                    key={prod.name}
                    className="px-3 py-1 rounded-full bg-background border border-border text-xs text-foreground"
                  >
                    <strong className="text-primary tabular-nums">
                      {prod.quantity}×
                    </strong>{" "}
                    {prod.name}{" "}
                    <span className="text-muted-foreground tabular-nums">
                      ({formatClpPrice(prod.spent)})
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Lista histórica de consumos */}
          <div className="space-y-3">
            <h4 className="font-subtitle text-xs uppercase tracking-widest text-primary">
              Detalle Histórico de Consumo ({historyState.sales.length})
            </h4>

            {historyState.loading ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Cargando historial de consumo...
              </div>
            ) : historyState.error ? (
              <div
                role="alert"
                className="rounded-xl bg-red-950/60 border border-red-500/40 p-4 text-xs text-red-200"
              >
                {historyState.error}
              </div>
            ) : historyState.sales.length === 0 ? (
              <div className="rounded-2xl bg-surface-elevated border border-border p-6 text-center space-y-1.5">
                <p className="text-sm font-semibold text-foreground">
                  Sin ventas desglosadas registradas aún
                </p>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  Cuando abras un pedido en la carta y selecciones a{" "}
                  <strong className="text-primary">★ {customer.name}</strong> en{" "}
                  <em>Pedido para</em>, cada venta finalizada quedará registrada aquí con sus productos.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {historyState.sales.map((sale) => (
                  <div
                    key={sale.id}
                    className="rounded-2xl bg-surface-elevated border border-border p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-border/70">
                      <div>
                        <span className="text-xs font-semibold text-foreground tabular-nums">
                          {sale.dateLabel}
                        </span>
                        <span className="ml-2 text-[11px] text-muted-foreground">
                          · {sale.paymentMethod || "Pago en Caja"}
                        </span>
                      </div>
                      <strong className="text-base font-bold text-primary tabular-nums">
                        {formatClpPrice(sale.total)}
                      </strong>
                    </div>

                    <ul className="space-y-1 text-xs sm:text-sm">
                      {(sale.items || []).map((item, idx) => (
                        <li
                          key={`${sale.id}-${idx}`}
                          className="flex items-baseline justify-between gap-2"
                        >
                          <span className="text-foreground/90">
                            <strong className="text-primary tabular-nums">
                              {item.quantity}×
                            </strong>{" "}
                            {item.name}
                            {item.variantLabel ? ` (${item.variantLabel})` : ""}
                          </span>
                          <span className="text-muted-foreground tabular-nums shrink-0">
                            {item.unitPrice > 0
                              ? formatClpPrice(item.lineTotal)
                              : "En barra"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
