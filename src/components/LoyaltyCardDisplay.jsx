import { QRCodeSVG } from "qrcode.react";
import { VasoStampIcon } from "./VasoStampIcon";

function buildStampRows(total) {
  const safeTotal = Math.max(1, Math.round(Number(total) || 1));

  if (safeTotal <= 3) {
    return [Array.from({ length: safeTotal }, (_, i) => i)];
  }

  let rowSizes;
  if (safeTotal % 2 === 0) {
    const preferredCols = [5, 4, 3, 2, 6, 7].find(
      (cols) => safeTotal % cols === 0
    );
    const cols = preferredCols || safeTotal / 2;
    rowSizes = Array.from({ length: safeTotal / cols }, () => cols);
  } else if (safeTotal <= 9) {
    rowSizes = [Math.ceil(safeTotal / 2), Math.floor(safeTotal / 2)];
  } else if (safeTotal % 5 === 0) {
    rowSizes = Array.from({ length: safeTotal / 5 }, () => 5);
  } else {
    const rowCount = Math.ceil(safeTotal / 5);
    const base = Math.floor(safeTotal / rowCount);
    const remainder = safeTotal % rowCount;
    rowSizes = Array.from({ length: rowCount }, (_, idx) =>
      idx < remainder ? base + 1 : base
    );
  }

  const rows = [];
  let cursor = 0;
  for (const size of rowSizes) {
    rows.push(Array.from({ length: size }, (_, offset) => cursor + offset));
    cursor += size;
  }
  return rows;
}

export function LoyaltyCardDisplay({
  customer,
  settings,
  authUser,
  onChangeCard,
  onLogout,
}) {
  const stampsRequired = settings?.stampsRequired || 10;
  const currentStamps = Number(customer.stampsCount) || 0;
  const rewardsAvailable = Number(customer.rewardsAvailable) || 0;
  const remaining = Math.max(0, stampsRequired - currentStamps);

  const stampRows = buildStampRows(stampsRequired);
  const maxCols = Math.max(...stampRows.map((row) => row.length));
  const tileWidth = `min(92px, calc((100% - ${(maxCols - 1) * 8}px) / ${maxCols}))`;

  const qrValue =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}#/admin?card=${encodeURIComponent(customer.cardCode)}`
      : customer.cardCode;

  return (
    <div className="rounded-3xl bg-card text-card-foreground border border-card-border p-6 sm:p-8 shadow-2xl space-y-6">
      {/* Cabecera de tarjeta */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-card-border">
        <div className="flex items-start gap-3.5">
          {customer.photoURL && (
            <img
              src={customer.photoURL}
              alt={customer.name}
              width={52}
              height={52}
              referrerPolicy="no-referrer"
              className="w-13 h-13 rounded-full object-cover border border-card-border shrink-0"
            />
          )}
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-obsidian-950 text-oak-300 text-[12px] font-semibold tracking-wider uppercase">
              Club Terránea · Tarjeta Digital
            </span>
            <h3 className="font-display text-2xl sm:text-3xl uppercase tracking-wide text-card-foreground">
              {customer.name}
            </h3>
            <p className="text-xs sm:text-sm text-card-muted">
              Código de tarjeta:{" "}
              <strong className="font-mono text-card-foreground bg-obsidian-100 px-2 py-0.5 rounded border border-card-border">
                {customer.cardCode}
              </strong>
            </p>
          </div>
        </div>

        {/* QR local en SVG */}
        <div className="flex flex-col items-center gap-2 p-4 sm:p-3.5 rounded-2xl bg-white border border-card-border self-center sm:self-auto shrink-0 shadow-sm">
          <QRCodeSVG
            value={qrValue}
            size={180}
            bgColor="#FFFFFF"
            fgColor="#171512"
            level="M"
            className="w-44 h-44 sm:w-36 sm:h-36"
            title={`Código QR tarjeta ${customer.cardCode}`}
          />
          <span className="text-xs sm:text-[12px] font-mono font-semibold text-card-muted">
            Muestra en caja
          </span>
        </div>
      </div>

      {/* Banner de premio disponible */}
      {rewardsAvailable > 0 && (
        <div
          role="status"
          className="rounded-2xl bg-matcha-100 border border-matcha-500/40 p-4 flex items-start gap-3 text-matcha-800"
        >
          <svg
            className="w-6 h-6 shrink-0 mt-0.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 12v10H4V12" />
            <path d="M2 7h20v5H2z" />
            <path d="M12 22V7" />
            <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
            <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
          </svg>
          <div>
            <p className="font-bold text-sm sm:text-base">
              ¡Tienes {rewardsAvailable}{" "}
              {rewardsAvailable === 1 ? "premio disponible" : "premios disponibles"}!
            </p>
            <p className="text-xs sm:text-sm mt-0.5">
              Presenta tu tarjeta en barra para canjear:{" "}
              <strong>{settings.rewardTitle}</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Grilla de sellos */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs sm:text-sm">
          <span className="font-semibold text-card-foreground">
            Sellos acumulados:{" "}
            <span className="tabular-nums text-oak-700">
              {currentStamps} / {stampsRequired}
            </span>
          </span>
          <span className="text-card-muted">
            {remaining === 1
              ? "¡Te falta 1 pedido para tu premio!"
              : `Faltan ${remaining} pedidos para tu premio`}
          </span>
        </div>

        <div
          className="space-y-2 sm:space-y-2.5"
          aria-label={`Progreso de tarjeta: ${currentStamps} de ${stampsRequired} sellos`}
        >
          {stampRows.map((row, rowIndex) => (
            <div
              key={rowIndex}
              className="flex justify-center gap-2 sm:gap-2.5"
            >
              {row.map((index) => {
                const filled = index < currentStamps;
                return (
                  <div
                    key={index}
                    style={{ width: tileWidth }}
                    className="aspect-square rounded-2xl border border-card-border/60 bg-white p-1 sm:p-1.5 flex flex-col items-center justify-center transition-colors shrink-0"
                  >
                    <VasoStampIcon
                      filled={filled}
                      className="w-full flex-1 min-h-0"
                    />
                    <span
                      className={`text-[11px] font-mono font-bold leading-none mt-0.5 tabular-nums ${
                        filled ? "text-card-foreground" : "text-card-muted"
                      }`}
                    >
                      {index + 1}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Resumen y acciones de sesión */}
      <div className="pt-4 border-t border-card-border flex flex-wrap items-center justify-between gap-3 text-xs text-card-muted">
        <div className="flex flex-wrap gap-4">
          <span>
            Pedidos totales:{" "}
            <strong className="text-card-foreground tabular-nums">
              {customer.totalOrders || 0}
            </strong>
          </span>
          <span>
            Premios canjeados:{" "}
            <strong className="text-card-foreground tabular-nums">
              {customer.rewardsRedeemed || 0}
            </strong>
          </span>
          <span>
            Promociones:{" "}
            <strong className="text-card-foreground">
              {customer.acceptsPromos ? "Activas" : "No"}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-4">
          {authUser ? (
            <button
              type="button"
              onClick={onLogout}
              className="text-xs font-semibold text-oak-700 hover:text-card-foreground underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              Cerrar sesión
            </button>
          ) : (
            <button
              type="button"
              onClick={onChangeCard}
              className="text-xs font-semibold text-oak-700 hover:text-card-foreground underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              Consultar otra tarjeta
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
