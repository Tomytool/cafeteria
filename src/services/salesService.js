import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "../lib/firebase";
import {
  buildSaleBreakdownLines,
  formatClpPrice,
  formatSaleDate,
} from "../utils/orderUtils";

const SALES_COLLECTION = "sales";
const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/terranea.cl@gmail.com";
const REQUEST_TIMEOUT_MS = 8000;

function withTimeout(promise, timeoutMs, message) {
  let timerId;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = window.setTimeout(() => reject(new Error(message)), timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timerId !== undefined) window.clearTimeout(timerId);
  });
}

async function sendSaleEmail({
  tableLabel,
  dateLabel,
  items,
  itemCount,
  total,
  paymentMethod,
}) {
  const breakdownText = buildSaleBreakdownLines(items).join("\n");
  const controller = new AbortController();
  const timerId = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

  try {
    const response = await fetch(FORMSUBMIT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        _subject: `Venta Finalizada — ${tableLabel} — ${dateLabel}`,
        _template: "table",
        mesa: tableLabel,
        fecha: dateLabel,
        metodo_pago: paymentMethod,
        cantidad_productos: String(itemCount),
        pedido_desglosado: breakdownText,
        valor_total: formatClpPrice(total),
      }),
    });

    if (!response.ok) {
      throw new Error("No se pudo enviar el correo de la venta.");
    }
  } finally {
    window.clearTimeout(timerId);
  }
}

async function saveSaleToFirestore({
  destinationId,
  tableLabel,
  items,
  itemCount,
  total,
  paymentMethod,
  dateLabel,
}) {
  if (!isFirebaseConfigured || !db || !auth?.currentUser) {
    return false;
  }

  const sanitizedItems = items.map((item) => ({
    productId: String(item.productId || ""),
    name: String(item.name || ""),
    variantLabel: item.variantLabel ? String(item.variantLabel) : "",
    quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
    unitPrice: Math.max(0, Math.round(Number(item.unitPrice) || 0)),
    lineTotal: Math.max(0, Math.round(Number(item.lineTotal) || 0)),
  }));

  const safeItemCount = Math.max(1, Math.round(Number(itemCount) || 1));
  const safeTotal = Math.max(0, Math.round(Number(total) || 0));

  await withTimeout(
    addDoc(collection(db, SALES_COLLECTION), {
      destinationId: String(destinationId || ""),
      tableLabel: String(tableLabel || ""),
      items: sanitizedItems,
      itemCount: safeItemCount,
      total: safeTotal,
      paymentMethod: String(paymentMethod || "Pago en Caja"),
      dateLabel: String(dateLabel || ""),
      createdByUid: auth.currentUser.uid,
      createdByEmail: auth.currentUser.email || "",
      createdAt: serverTimestamp(),
    }),
    REQUEST_TIMEOUT_MS,
    "Tiempo de espera agotado al guardar la venta."
  );

  return true;
}

export async function submitTableSale({
  destinationId,
  tableLabel,
  items,
  itemCount,
  total,
  paymentMethod = "Pago en Caja",
  dateLabel: providedDateLabel,
}) {
  const dateLabel = providedDateLabel || formatSaleDate(new Date());

  const [emailResult, cloudResult] = await Promise.allSettled([
    sendSaleEmail({
      tableLabel,
      dateLabel,
      items,
      itemCount,
      total,
      paymentMethod,
    }),
    saveSaleToFirestore({
      destinationId,
      tableLabel,
      items,
      itemCount,
      total,
      paymentMethod,
      dateLabel,
    }),
  ]);

  const emailSent = emailResult.status === "fulfilled";
  const savedInCloud =
    cloudResult.status === "fulfilled" && cloudResult.value === true;

  return {
    ok: emailSent || savedInCloud,
    emailSent,
    savedInCloud,
    destinationId,
    tableLabel,
    items,
    itemCount,
    total,
    paymentMethod,
    dateLabel,
  };
}
