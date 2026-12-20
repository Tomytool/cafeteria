import { useState } from "react";
import {
  buildTableSaleReceiptText,
  formatClpPrice,
} from "../utils/orderUtils";

const DEFAULT_WHATSAPP_PHONE = "+56 9 3236 0880";

function normalizeWhatsappPhone(rawPhone) {
  const digits = String(rawPhone || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.length === 9 && digits.startsWith("9")) {
    return `56${digits}`;
  }
  return digits;
}

export function TableSaleReceipt({
  sale,
  hasPendingTables,
  onContinue,
  onCloseDrawer,
}) {
  const defaultPhone = sale.loyaltyPhone || DEFAULT_WHATSAPP_PHONE;
  const [whatsappPhone, setWhatsappPhone] = useState(defaultPhone);

  const receiptText = buildTableSaleReceiptText(sale);
  const normalizedPhone = normalizeWhatsappPhone(whatsappPhone);
  const isValidPhone = normalizedPhone.length >= 8;
  const whatsappUrl = isValidPhone
    ? `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(receiptText)}`
    : "#";

  return (
    <div className="space-y-4">
      <div
        role="status"
        className="rounded-2xl bg-matcha-950 border border-matcha-500/50 p-4 text-matcha-300 space-y-1.5"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold text-sm sm:text-base">
            Venta finalizada · {sale.tableLabel}
          </p>
          <span className="px-2.5 py-0.5 rounded-full text-[12px] font-bold uppercase tracking-wider bg-matcha-500/20 text-matcha-200 border border-matcha-500/40">
            {sale.paymentMethod}
          </span>
        </div>
        <p className="text-xs text-matcha-200/90">
          {sale.sending
            ? "Enviando resumen a terranea.cl@gmail.com y registrando venta..."
            : sale.emailSent
              ? "Datos enviados a terranea.cl@gmail.com."
              : "No se pudo enviar el correo automático; puedes enviar el comprobante por WhatsApp."}
          {!sale.sending && sale.savedInCloud
            ? " Venta registrada en la nube."
            : ""}
        </p>
      </div>

      {/* Comprobante desglosado */}
      <div className="rounded-2xl bg-surface-elevated border border-primary/40 p-4 space-y-3 shadow-lg">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
          <div>
            <span className="text-[12px] font-semibold uppercase tracking-widest text-primary block">
              Resumen de Compra
            </span>
            <h3 className="font-display text-xl uppercase tracking-wide text-foreground">
              {sale.tableLabel}
            </h3>
          </div>
          <div className="text-right">
            <span className="text-[12px] uppercase tracking-wider text-muted-foreground block">
              Fecha y hora
            </span>
            <span className="text-xs font-semibold text-foreground tabular-nums">
              {sale.dateLabel}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Pedido desglosado ({sale.itemCount})</span>
            <span>Subtotal</span>
          </div>
          <ul className="space-y-2 text-sm">
            {sale.items.map((item) => (
              <li
                key={item.key}
                className="flex items-start justify-between gap-3 py-1.5 border-b border-border/50 last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="text-foreground font-medium">
                    <strong className="text-primary tabular-nums">
                      {item.quantity}×
                    </strong>{" "}
                    {item.name}
                    {item.variantLabel ? ` (${item.variantLabel})` : ""}
                  </p>
                  {item.unitPrice > 0 && (
                    <p className="text-[12px] text-muted-foreground tabular-nums">
                      {formatClpPrice(item.unitPrice)} c/u
                    </p>
                  )}
                </div>
                <span className="text-base font-semibold text-foreground tabular-nums shrink-0">
                  {item.unitPrice > 0
                    ? formatClpPrice(item.lineTotal)
                    : "En barra"}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-3 border-t border-border flex items-baseline justify-between">
          <span className="text-sm font-semibold text-muted-foreground">
            Valor Total ({sale.tableLabel})
          </span>
          <strong className="font-display text-2xl text-primary tabular-nums">
            {formatClpPrice(sale.total)}
          </strong>
        </div>
      </div>

      {/* Número de destino para WhatsApp */}
      <div className="rounded-2xl bg-surface-elevated border border-border p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="receipt-whatsapp-phone"
            className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Número de WhatsApp destino
          </label>
          {whatsappPhone !== DEFAULT_WHATSAPP_PHONE && (
            <button
              type="button"
              onClick={() => setWhatsappPhone(DEFAULT_WHATSAPP_PHONE)}
              className="text-[12px] font-semibold text-primary hover:underline cursor-pointer"
            >
              Usar Terránea
            </button>
          )}
        </div>
        <input
          id="receipt-whatsapp-phone"
          type="tel"
          inputMode="tel"
          value={whatsappPhone}
          onChange={(e) => setWhatsappPhone(e.target.value)}
          placeholder="+56 9 1234 5678"
          className="w-full h-10 px-3 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
        />
        {!isValidPhone && (
          <p className="text-[12px] text-red-300">
            Ingresa un número válido (ej: +56 9 1234 5678).
          </p>
        )}
      </div>

      {/* Acciones del comprobante */}
      <div className="space-y-2">
        <a
          href={whatsappUrl}
          target={isValidPhone ? "_blank" : undefined}
          rel={isValidPhone ? "noopener noreferrer" : undefined}
          aria-disabled={!isValidPhone}
          onClick={(e) => {
            if (!isValidPhone) e.preventDefault();
          }}
          className={`w-full min-h-11 rounded-full font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
            isValidPhone
              ? "bg-primary hover:bg-primary-hover text-primary-foreground"
              : "bg-surface-elevated border border-border text-muted-foreground cursor-not-allowed opacity-60"
          }`}
        >
          Enviar Comprobante por WhatsApp
        </a>
        <button
          type="button"
          onClick={hasPendingTables ? onContinue : onCloseDrawer}
          className="w-full min-h-10.5 rounded-full bg-surface-elevated border border-border hover:border-primary/60 text-xs font-semibold text-foreground cursor-pointer"
        >
          {hasPendingTables ? "Ver Otros Clientes" : "Cerrar"}
        </button>
      </div>
    </div>
  );
}
