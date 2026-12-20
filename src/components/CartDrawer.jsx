import { useEffect, useState } from "react";
import { evaluateCustomerPremium } from "../services/premiumService";
import { submitTableSale } from "../services/salesService";
import {
  calculateCartTotals,
  countItemsByDestination,
  findMatchingLoyaltyCustomers,
  formatClpPrice,
  formatSaleDate,
  groupCartByDestination,
} from "../utils/orderUtils";
import { TableSaleReceipt } from "./TableSaleReceipt";

export function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  customerTabs = [],
  loyaltyCustomers = [],
  premiumSettings,
  activeDestination,
  onChangeDestination,
  onCreateCustomerTab,
  onUpdateQuantity,
  onRemoveItem,
  onClearDestination,
}) {
  const [finalizedSale, setFinalizedSale] = useState(undefined);
  const [tipByDestination, setTipByDestination] = useState({});
  const [newCustomerName, setNewCustomerName] = useState("");
  const [saleError, setSaleError] = useState("");

  const handleClose = () => {
    setFinalizedSale(undefined);
    setSaleError("");
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setFinalizedSale(undefined);
        setSaleError("");
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const groupedOrders = groupCartByDestination(cartItems, customerTabs);
  const itemCounts = countItemsByDestination(cartItems);
  const { totalItems } = calculateCartTotals(cartItems);
  const matchingClubMembers = findMatchingLoyaltyCustomers(
    loyaltyCustomers,
    newCustomerName
  );

  const handleCreateTabInDrawer = (event) => {
    event.preventDefault();
    const trimmed = newCustomerName.trim();
    if (!trimmed || !onCreateCustomerTab) return;
    onCreateCustomerTab(trimmed);
    setNewCustomerName("");
  };

  const handleSelectClubMemberInDrawer = (member) => {
    if (!onCreateCustomerTab) return;
    onCreateCustomerTab({ name: member.name, loyaltyCustomer: member });
    setNewCustomerName("");
  };

  const handleDeleteCustomerOrder = (destinationId) => {
    onClearDestination(destinationId);
    setTipByDestination((prev) => {
      const next = { ...prev };
      delete next[destinationId];
      return next;
    });
  };
  const pendingGrandTotal = groupedOrders.reduce((sum, group) => {
    const tip = tipByDestination[group.id]
      ? Math.round(group.subtotal * 0.1)
      : 0;
    return sum + group.subtotal + tip;
  }, 0);

  const handleFinalizeTable = (group) => {
    setSaleError("");
    const hasTip = Boolean(tipByDestination[group.id]);
    const tipAmount = hasTip ? Math.round(group.subtotal * 0.1) : 0;
    const saleItems =
      tipAmount > 0
        ? [
            ...group.items,
            {
              key: `${group.id}__propina-10`,
              productId: "propina-10",
              name: "Propina (10%)",
              variantLabel: "",
              quantity: 1,
              unitPrice: tipAmount,
              lineTotal: tipAmount,
            },
          ]
        : group.items;
    const saleTotal = group.subtotal + tipAmount;
    const dateLabel = formatSaleDate(new Date());

    const salePayload = {
      destinationId: group.id,
      tableLabel: group.label,
      loyaltyCustomerId: group.loyaltyCustomerId || null,
      loyaltyCardCode: group.loyaltyCardCode || null,
      loyaltyPhone: group.loyaltyPhone || "",
      items: saleItems,
      itemCount: group.itemCount,
      total: saleTotal,
      paymentMethod: "Pago en Caja",
      dateLabel,
    };

    // Respuesta optimista instantánea: limpia la mesa y muestra el comprobante al momento
    onClearDestination(group.id);
    setTipByDestination((prev) => {
      const next = { ...prev };
      delete next[group.id];
      return next;
    });
    setFinalizedSale({
      ...salePayload,
      sending: true,
      emailSent: false,
      savedInCloud: false,
    });

    submitTableSale(salePayload)
      .then((result) => {
        setFinalizedSale((prev) =>
          prev &&
          prev.destinationId === salePayload.destinationId &&
          prev.dateLabel === salePayload.dateLabel
            ? { ...result, sending: false }
            : prev
        );
      })
      .catch(() => {
        setFinalizedSale((prev) =>
          prev &&
          prev.destinationId === salePayload.destinationId &&
          prev.dateLabel === salePayload.dateLabel
            ? { ...prev, sending: false, emailSent: false, savedInCloud: false }
            : prev
        );
      });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-lg h-full bg-surface border-l border-border flex flex-col text-foreground shadow-2xl">
        {/* Cabecera */}
        <div className="p-5 border-b border-border flex items-center justify-between gap-3">
          <div>
            <span className="font-subtitle text-xs uppercase tracking-widest text-primary block">
              Tu Pedido Terránea
            </span>
            <h2
              id="cart-drawer-title"
              className="font-display text-2xl uppercase tracking-wide text-foreground"
            >
              Resumen por Cliente ({totalItems})
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar carrito"
            className="min-w-11 min-h-11 flex items-center justify-center rounded-xl text-muted-foreground hover:text-primary hover:bg-surface-elevated cursor-pointer"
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

        {/* Selector y creador de cliente activo para próximos productos */}
        <div className="px-5 py-3 bg-surface-elevated/70 border-b border-border space-y-2.5">
          <form onSubmit={handleCreateTabInDrawer} className="flex items-center gap-2">
            <input
              type="text"
              maxLength={50}
              aria-label="Nombre de nuevo cliente"
              value={newCustomerName}
              onChange={(e) => setNewCustomerName(e.target.value)}
              placeholder="Nuevo cliente (ej: Andrés)..."
              className="flex-1 min-h-9 px-3 py-1 rounded-lg bg-input border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={!newCustomerName.trim()}
              className="min-h-9 px-3.5 py-1 rounded-lg bg-primary hover:bg-primary-hover disabled:opacity-45 text-primary-foreground text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              + Cliente
            </button>
          </form>

          {matchingClubMembers.length > 0 && (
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
                    onClick={() => handleSelectClubMemberInDrawer(member)}
                    className="min-h-7 px-2.5 py-0.5 rounded-full bg-background border border-primary/40 hover:border-primary text-[12px] font-semibold text-foreground inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span className="text-primary">★</span>
                    <span>{member.name}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      ({member.cardCode})
                    </span>
                    {isPrem && (
                      <span className="px-1.5 rounded-full text-[10px] font-bold uppercase bg-primary/20 text-primary">
                        Premium
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {customerTabs.length > 0 && (
            <div className="space-y-1.5">
              <span className="block text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
                Agregando productos para:
              </span>
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Seleccionar cliente activo"
              >
                {customerTabs.map((tab) => {
                  const selected = activeDestination === tab.id;
                  const count = itemCounts.get(tab.id) || 0;
                  return (
                    <div
                      key={tab.id}
                      className={`inline-flex items-center rounded-full border transition-colors ${
                        selected
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-surface border-border text-foreground/80 hover:border-primary/60"
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onChangeDestination(tab.id)}
                        className="min-h-8 px-3 py-1 rounded-full text-xs font-bold cursor-pointer"
                      >
                        {tab.label}
                        {count > 0 ? ` (${count})` : ""}
                      </button>
                      {count === 0 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomerOrder(tab.id)}
                          aria-label={`Cerrar pestaña de ${tab.label}`}
                          className={`pr-2.5 pl-0.5 min-h-8 flex items-center justify-center text-xs cursor-pointer ${
                            selected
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

        {/* Contenido principal */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {saleError && (
            <div
              role="alert"
              className="rounded-xl bg-red-950/70 border border-red-500/40 px-4 py-3 text-xs text-red-200"
            >
              {saleError}
            </div>
          )}

          {finalizedSale ? (
            <TableSaleReceipt
              sale={finalizedSale}
              hasPendingTables={groupedOrders.length > 0}
              onContinue={() => setFinalizedSale(undefined)}
              onCloseDrawer={handleClose}
            />
          ) : groupedOrders.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <svg
                className="w-12 h-12 mx-auto text-primary/60"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <h3 className="font-display text-xl uppercase text-foreground">
                No hay pedidos activos
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-xs mx-auto">
                Escribe el nombre del cliente arriba para crear su pestaña y presiona{" "}
                <strong>Agregar</strong> en los productos del menú.
              </p>
            </div>
          ) : (
            groupedOrders.map((group) => {
              const hasTip = Boolean(tipByDestination[group.id]);
              const suggestedTip = Math.round(group.subtotal * 0.1);
              const tipAmount = hasTip ? suggestedTip : 0;
              const tableTotal = group.subtotal + tipAmount;

              return (
                <div
                  key={group.id}
                  className="rounded-2xl bg-surface-elevated border border-border p-4 space-y-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-border">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                      <h3 className="font-display text-xl uppercase tracking-wide text-foreground">
                        {group.label}
                      </h3>
                      {group.loyaltyCardCode && (
                        <span className="px-2 py-0.5 rounded bg-background border border-primary/40 font-mono text-[11px] text-primary font-semibold">
                          ★ {group.loyaltyCardCode}
                        </span>
                      )}
                    </div>
                    <span className="text-base font-semibold text-primary tabular-nums">
                      Subtotal: {formatClpPrice(group.subtotal)}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {group.items.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-3 bg-background/60 rounded-xl p-2.5 border border-border/70"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            width={44}
                            height={44}
                            className="w-11 h-11 rounded-lg object-cover shrink-0 bg-surface"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {item.name}
                              {item.variantLabel
                                ? ` (${item.variantLabel})`
                                : ""}
                            </p>
                            <p className="text-xs text-primary font-bold tabular-nums">
                              {item.unitPrice > 0
                                ? `${formatClpPrice(item.lineTotal)} (${item.displayPrice} c/u)`
                                : "Consultar en barra"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <div className="inline-flex items-center rounded-lg bg-surface border border-border h-8">
                            <button
                              type="button"
                              aria-label={`Quitar uno de ${item.name}`}
                              onClick={() =>
                                onUpdateQuantity(item.key, item.quantity - 1)
                              }
                              className="w-7 h-full flex items-center justify-center text-xs font-bold hover:bg-obsidian-700 rounded-l-lg cursor-pointer"
                            >
                              −
                            </button>
                            <span className="w-6 text-center text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Agregar uno de ${item.name}`}
                              onClick={() =>
                                onUpdateQuantity(item.key, item.quantity + 1)
                              }
                              className="w-7 h-full flex items-center justify-center text-xs font-bold hover:bg-obsidian-700 rounded-r-lg cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Eliminar ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-red-300 hover:bg-red-950/50 cursor-pointer"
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
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Propina opcional 10% + Acción individual de venta por mesa */}
                  <div className="pt-2.5 border-t border-border/70 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <button
                        type="button"
                        disabled={group.subtotal <= 0}
                        aria-pressed={hasTip}
                        onClick={() =>
                          setTipByDestination((prev) => ({
                            ...prev,
                            [group.id]: !prev[group.id],
                          }))
                        }
                        className={`min-h-9 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-45 ${
                          hasTip
                            ? "bg-matcha-950 border-matcha-500/60 text-matcha-300"
                            : "bg-surface border-border text-foreground/85 hover:border-primary/60"
                        }`}
                      >
                        {hasTip
                          ? `✓ Propina 10% (${formatClpPrice(suggestedTip)})`
                          : `+ Propina 10% (${formatClpPrice(suggestedTip)})`}
                      </button>
                      {hasTip && (
                        <span className="text-xs font-semibold text-matcha-300 tabular-nums">
                          + {formatClpPrice(tipAmount)} propina
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="text-xs text-muted-foreground">
                        <span className="block font-semibold text-foreground/90">
                          Pago en Caja
                        </span>
                        <span className="tabular-nums">
                          {group.itemCount}{" "}
                          {group.itemCount === 1 ? "producto" : "productos"} ·{" "}
                          <strong className="text-primary">
                            {formatClpPrice(tableTotal)}
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomerOrder(group.id)}
                          aria-label={`Borrar pedido de ${group.label}`}
                          className="min-h-10 px-3.5 rounded-full bg-surface border border-border hover:border-red-500/60 hover:bg-red-950/40 text-xs font-semibold text-muted-foreground hover:text-red-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M3 6h18" />
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                          </svg>
                          Borrar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFinalizeTable(group)}
                          className="min-h-10 px-4 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                        >
                          Finalizar Venta
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pie fijo con total general pendiente */}
        {!finalizedSale && groupedOrders.length > 0 && (
          <div className="p-5 border-t border-border bg-background flex items-baseline justify-between gap-4">
            <span className="text-xs font-medium text-muted-foreground">
              Total pendiente ({groupedOrders.length}{" "}
              {groupedOrders.length === 1 ? "cliente" : "clientes"})
            </span>
            <strong className="font-display text-2xl text-primary tabular-nums">
              {formatClpPrice(pendingGrandTotal)}
            </strong>
          </div>
        )}
      </div>
    </div>
  );
}
