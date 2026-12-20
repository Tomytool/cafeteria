import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from "firebase/firestore";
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
  loyaltyCardCode,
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

  const clientDisplay = loyaltyCardCode
    ? `${tableLabel} (${loyaltyCardCode})`
    : tableLabel;

  try {
    const response = await fetch(FORMSUBMIT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        _subject: `Venta Finalizada — ${clientDisplay} — ${dateLabel}`,
        _template: "table",
        cliente: clientDisplay,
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
  loyaltyCustomerId,
  loyaltyCardCode,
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
  const cleanCustomerId = loyaltyCustomerId ? String(loyaltyCustomerId) : null;
  const cleanCardCode = loyaltyCardCode ? String(loyaltyCardCode) : null;

  const saleDocData = {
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
    ...(cleanCustomerId ? { loyaltyCustomerId: cleanCustomerId } : {}),
    ...(cleanCardCode ? { loyaltyCardCode: cleanCardCode } : {}),
  };

  if (!cleanCustomerId) {
    await withTimeout(
      addDoc(collection(db, SALES_COLLECTION), saleDocData),
      REQUEST_TIMEOUT_MS,
      "Tiempo de espera agotado al guardar la venta."
    );
    return true;
  }

  const nowMs = Date.now();
  await withTimeout(
    runTransaction(db, async (tx) => {
      const custRef = doc(db, "loyalty_customers", cleanCustomerId);
      const custSnap = await tx.get(custRef);
      const newSaleRef = doc(collection(db, SALES_COLLECTION));

      tx.set(newSaleRef, saleDocData);

      if (custSnap.exists()) {
        const custData = custSnap.data();
        const prevRecent = Array.isArray(custData.recentPurchases)
          ? custData.recentPurchases
          : [];
        const nextRecent = [
          ...prevRecent,
          { dateMs: nowMs, total: safeTotal },
        ].slice(-100);

        tx.update(custRef, {
          totalSpent: Math.max(0, Number(custData.totalSpent) || 0) + safeTotal,
          salesCount: Math.max(0, Number(custData.salesCount) || 0) + 1,
          recentPurchases: nextRecent,
          lastPurchaseAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }),
    REQUEST_TIMEOUT_MS,
    "Tiempo de espera agotado al registrar el consumo del cliente."
  );

  return true;
}

export async function submitTableSale({
  destinationId,
  tableLabel,
  loyaltyCustomerId = null,
  loyaltyCardCode = null,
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
      loyaltyCardCode,
      dateLabel,
      items,
      itemCount,
      total,
      paymentMethod,
    }),
    saveSaleToFirestore({
      destinationId,
      tableLabel,
      loyaltyCustomerId,
      loyaltyCardCode,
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
    loyaltyCustomerId,
    loyaltyCardCode,
    items,
    itemCount,
    total,
    paymentMethod,
    dateLabel,
  };
}

export async function getCustomerSalesHistory(loyaltyCustomerId) {
  if (!isFirebaseConfigured || !db || !loyaltyCustomerId) {
    return { sales: [], topProducts: [] };
  }

  const q = query(
    collection(db, SALES_COLLECTION),
    where("loyaltyCustomerId", "==", loyaltyCustomerId)
  );
  const snapshot = await getDocs(q);

  const rawSales = snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    const createdAtMs =
      typeof data.createdAt?.toMillis === "function"
        ? data.createdAt.toMillis()
        : 0;
    return {
      id: docSnap.id,
      ...data,
      createdAtMs,
    };
  });

  const sales = rawSales.toSorted((a, b) => b.createdAtMs - a.createdAtMs);

  const productStats = new Map();
  for (const sale of sales) {
    const items = Array.isArray(sale.items) ? sale.items : [];
    for (const item of items) {
      if (item.productId === "propina-10") continue;
      const label = item.variantLabel
        ? `${item.name} (${item.variantLabel})`
        : item.name;
      if (!label) continue;

      const current = productStats.get(label) || {
        name: label,
        quantity: 0,
        spent: 0,
      };
      current.quantity += Number(item.quantity) || 0;
      current.spent += Number(item.lineTotal) || 0;
      productStats.set(label, current);
    }
  }

  const topProducts = Array.from(productStats.values())
    .toSorted((a, b) => b.quantity - a.quantity || b.spent - a.spent)
    .slice(0, 3);

  return { sales, topProducts };
}
