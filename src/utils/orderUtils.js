const LEGACY_LABELS = new Map([
  ["mesa-1", "Mesa 1"],
  ["mesa-2", "Mesa 2"],
  ["mesa-3", "Mesa 3"],
  ["para-llevar", "Para llevar"],
]);

export function getLegacyDestinationLabel(destinationId) {
  return LEGACY_LABELS.get(destinationId) ?? "Cliente";
}

export function buildCustomerTabId(name) {
  const slug =
    String(name || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 22) || "cliente";
  const suffix = Date.now().toString(36).slice(-6);
  return `c-${slug}-${suffix}`;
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

export function countItemsByDestination(cartItems) {
  const counts = new Map();
  for (const item of cartItems) {
    counts.set(
      item.destinationId,
      (counts.get(item.destinationId) || 0) + (Number(item.quantity) || 0)
    );
  }
  return counts;
}

export function findMatchingLoyaltyCustomers(loyaltyCustomers, rawQuery) {
  const q = String(rawQuery || "").trim().toLowerCase();
  if (q.length < 2 || !Array.isArray(loyaltyCustomers)) return [];

  return loyaltyCustomers
    .filter((c) =>
      `${c.name || ""} ${c.cardCode || ""} ${c.email || ""} ${c.phone || ""}`
        .toLowerCase()
        .includes(q)
    )
    .slice(0, 5);
}

export function groupCartByDestination(cartItems, customerTabs = []) {
  const grouped = new Map(
    customerTabs.map((tab) => [
      tab.id,
      {
        id: tab.id,
        label: tab.label,
        loyaltyCustomerId: tab.loyaltyCustomerId || null,
        loyaltyCardCode: tab.loyaltyCardCode || null,
        loyaltyPhone: tab.loyaltyPhone || "",
        items: [],
        subtotal: 0,
        itemCount: 0,
      },
    ])
  );

  for (const item of cartItems) {
    let group = grouped.get(item.destinationId);
    if (!group) {
      const fallbackLabel =
        item.destinationLabel ||
        LEGACY_LABELS.get(item.destinationId) ||
        "Cliente";
      group = {
        id: item.destinationId,
        label: fallbackLabel,
        loyaltyCustomerId: item.loyaltyCustomerId || null,
        loyaltyCardCode: item.loyaltyCardCode || null,
        loyaltyPhone: item.loyaltyPhone || "",
        items: [],
        subtotal: 0,
        itemCount: 0,
      };
      grouped.set(item.destinationId, group);
    }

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
    `Cliente: *${tableLabel}*`,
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
