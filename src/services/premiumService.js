import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "../lib/firebase";

export const DEFAULT_PREMIUM_SETTINGS = {
  enabled: true,
  evaluationMode: "rolling_days", // 'historical' | 'rolling_days'
  windowDays: 30,
  minOrders: 5,
  minSpent: 25000,
  matchType: "any", // 'any' (O) | 'all' (Y)
  benefitLabel: "Cliente frecuente destacado",
};

const PREMIUM_DOC_PATH = ["settings", "premium"];

function normalizePremiumSettings(data) {
  if (!data) return DEFAULT_PREMIUM_SETTINGS;

  return {
    enabled: data.enabled !== false,
    evaluationMode:
      data.evaluationMode === "historical" ? "historical" : "rolling_days",
    windowDays: Math.min(
      365,
      Math.max(1, Math.round(Number(data.windowDays) || 30))
    ),
    minOrders: Math.max(0, Math.round(Number(data.minOrders ?? 5) || 0)),
    minSpent: Math.max(0, Math.round(Number(data.minSpent ?? 25000) || 0)),
    matchType: data.matchType === "all" ? "all" : "any",
    benefitLabel:
      typeof data.benefitLabel === "string"
        ? data.benefitLabel
        : DEFAULT_PREMIUM_SETTINGS.benefitLabel,
  };
}

export function subscribePremiumSettings(onData) {
  if (!isFirebaseConfigured || !db) {
    onData(DEFAULT_PREMIUM_SETTINGS);
    return () => {};
  }

  return onSnapshot(
    doc(db, ...PREMIUM_DOC_PATH),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_PREMIUM_SETTINGS);
        return;
      }
      onData(normalizePremiumSettings(snap.data()));
    },
    () => {
      onData(DEFAULT_PREMIUM_SETTINGS);
    }
  );
}

export async function updatePremiumSettings(rawSettings) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }

  const normalized = normalizePremiumSettings(rawSettings);
  if (normalized.minOrders <= 0 && normalized.minSpent <= 0) {
    throw new Error(
      "Define al menos un mínimo de compras o un monto mínimo en pesos mayores a 0."
    );
  }

  await setDoc(doc(db, ...PREMIUM_DOC_PATH), {
    enabled: normalized.enabled,
    evaluationMode: normalized.evaluationMode,
    windowDays: normalized.windowDays,
    minOrders: normalized.minOrders,
    minSpent: normalized.minSpent,
    matchType: normalized.matchType,
    benefitLabel: normalized.benefitLabel.trim().slice(0, 160),
    updatedAt: serverTimestamp(),
  });
}

export function evaluateCustomerPremium(
  customer,
  rawSettings = DEFAULT_PREMIUM_SETTINGS,
  nowMs = Date.now()
) {
  const settings = normalizePremiumSettings(rawSettings);
  const manualPremium = customer?.manualPremium === true;

  let evaluatedOrders = 0;
  let evaluatedSpent = 0;

  if (settings.evaluationMode === "rolling_days") {
    const cutoffMs = nowMs - settings.windowDays * 24 * 60 * 60 * 1000;
    const recentList = Array.isArray(customer?.recentPurchases)
      ? customer.recentPurchases
      : [];

    for (const entry of recentList) {
      const dateMs = Number(entry?.dateMs) || 0;
      if (dateMs >= cutoffMs) {
        evaluatedOrders += 1;
        evaluatedSpent += Math.max(0, Number(entry?.total) || 0);
      }
    }
  } else {
    // Modo histórico acumulado: usa salesCount (o totalOrders como respaldo histórico) y totalSpent
    const salesCount = Number(customer?.salesCount) || 0;
    const totalOrders = Number(customer?.totalOrders) || 0;
    evaluatedOrders = Math.max(salesCount, totalOrders);
    evaluatedSpent = Math.max(0, Number(customer?.totalSpent) || 0);
  }

  if (manualPremium) {
    return {
      isPremium: true,
      reason: "manual",
      evaluatedOrders,
      evaluatedSpent,
    };
  }

  if (!settings.enabled) {
    return {
      isPremium: false,
      reason: "disabled",
      evaluatedOrders,
      evaluatedSpent,
    };
  }

  const hasOrderRule = settings.minOrders > 0;
  const hasSpentRule = settings.minSpent > 0;

  if (!hasOrderRule && !hasSpentRule) {
    return {
      isPremium: false,
      reason: "no_rules",
      evaluatedOrders,
      evaluatedSpent,
    };
  }

  const meetsOrders = hasOrderRule && evaluatedOrders >= settings.minOrders;
  const meetsSpent = hasSpentRule && evaluatedSpent >= settings.minSpent;

  let automaticMatch;
  if (hasOrderRule && hasSpentRule) {
    automaticMatch =
      settings.matchType === "all"
        ? meetsOrders && meetsSpent
        : meetsOrders || meetsSpent;
  } else if (hasOrderRule) {
    automaticMatch = meetsOrders;
  } else {
    automaticMatch = meetsSpent;
  }

  return {
    isPremium: automaticMatch,
    reason: automaticMatch ? "criteria" : "none",
    evaluatedOrders,
    evaluatedSpent,
  };
}
