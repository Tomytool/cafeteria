export const ORDER_DESTINATIONS = [
  { id: "mesa-1", label: "Mesa 1" },
  { id: "mesa-2", label: "Mesa 2" },
  { id: "mesa-3", label: "Mesa 3" },
  { id: "para-llevar", label: "Para llevar" },
];

const DESTINATION_LABELS = new Map(
  ORDER_DESTINATIONS.map(({ id, label }) => [id, label])
);

export function getDestinationLabel(destinationId) {
  return DESTINATION_LABELS.get(destinationId) ?? "Mesa 1";
}

export function parseClpPrice(priceText) {
  if (typeof priceText === "number" && Number.isFinite(priceText)) {
    return priceText;
  }
  const digits = String(priceText || "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}

export function formatClpPrice(amount) {
  const safeAmount = Math.max(0, Math.round(Number(amount) || 0));
  return `$${safeAmount.toLocaleString("es-CL")}`;
}

export function groupCartByDestination(cartItems) {
  const grouped = new Map(
    ORDER_DESTINATIONS.map((dest) => [
      dest.id,
      { ...dest, items: [], subtotal: 0, itemCount: 0 },
    ])
  );

  for (const item of cartItems) {
    const group = grouped.get(item.destinationId);
    if (!group) continue;
    const lineTotal = item.unitPrice * item.quantity;
    group.items.push({ ...item, lineTotal });
    group.subtotal += lineTotal;
    group.itemCount += item.quantity;
  }

  return Array.from(grouped.values()).filter((g) => g.items.length > 0);
}

export function calculateCartTotals(cartItems) {
  return cartItems.reduce(
    (acc, item) => ({
      totalItems: acc.totalItems + item.quantity,
      grandTotal: acc.grandTotal + item.unitPrice * item.quantity,
    }),
    { totalItems: 0, grandTotal: 0 }
  );
}

export function buildOrderSummaryText(groupedOrders, grandTotal) {
  const lines = ["*PEDIDO TERRÁNEA COFFEE BAR*", ""];

  for (const group of groupedOrders) {
    lines.push(`*${group.label}*`);
    for (const item of group.items) {
      const variantText = item.variantLabel ? ` (${item.variantLabel})` : "";
      const priceText =
        item.unitPrice > 0
          ? formatClpPrice(item.lineTotal)
          : "Consultar en barra";
      lines.push(`• ${item.quantity}x ${item.name}${variantText} — ${priceText}`);
    }
    lines.push(`Subtotal ${group.label}: ${formatClpPrice(group.subtotal)}`);
    lines.push("");
  }

  lines.push(`*TOTAL COMPRA: ${formatClpPrice(grandTotal)}*`);
  return lines.join("\n");
}

export function formatSaleDate(date = new Date()) {
  return new Intl.DateTimeFormat("es-CL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function buildSaleBreakdownLines(items) {
  return items.map((item) => {
    const variantText = item.variantLabel ? ` (${item.variantLabel})` : "";
    const priceText =
      item.unitPrice > 0
        ? `${formatClpPrice(item.lineTotal)} (${formatClpPrice(item.unitPrice)} c/u)`
        : "Consultar en barra";
    return `${item.quantity}x ${item.name}${variantText} — ${priceText}`;
  });
}

export function buildTableSaleReceiptText({
  tableLabel,
  dateLabel,
  items,
  total,
  paymentMethod = "Pago en Caja",
}) {
  const lines = [
    "*VENTA FINALIZADA — TERRÁNEA COFFEE BAR*",
    `Mesa: *${tableLabel}*`,
    `Fecha: ${dateLabel}`,
    `Pago: ${paymentMethod}`,
    "",
    "*Pedido desglosado:*",
    ...buildSaleBreakdownLines(items).map((line) => `• ${line}`),
    "",
    `*VALOR TOTAL: ${formatClpPrice(total)}*`,
  ];

  return lines.join("\n");
}
