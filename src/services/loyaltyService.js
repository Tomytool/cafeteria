import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "../lib/firebase";

export const DEFAULT_LOYALTY_SETTINGS = {
  stampsRequired: 10,
  rewardTitle: "1 café o mocktail gratis a elección",
};

export function normalizePhone(phone) {
  return phone.replace(/[^\d+]/g, "").trim();
}

function generateCardCode() {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `TERR-${digits}`;
}

export function subscribeLoyaltySettings(onData) {
  if (!isFirebaseConfigured || !db) {
    onData(DEFAULT_LOYALTY_SETTINGS);
    return () => {};
  }

  const ref = doc(db, "settings", "loyalty");
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_LOYALTY_SETTINGS);
        return;
      }
      const data = snap.data();
      onData({
        stampsRequired: Number(data.stampsRequired) || 10,
        rewardTitle:
          data.rewardTitle || DEFAULT_LOYALTY_SETTINGS.rewardTitle,
      });
    },
    () => {
      onData(DEFAULT_LOYALTY_SETTINGS);
    }
  );
}

export async function updateLoyaltySettings({ stampsRequired, rewardTitle }) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }

  const safeStamps = Math.max(3, Math.min(20, Number(stampsRequired) || 10));
  await setDoc(
    doc(db, "settings", "loyalty"),
    {
      stampsRequired: safeStamps,
      rewardTitle:
        rewardTitle.trim() || DEFAULT_LOYALTY_SETTINGS.rewardTitle,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function findCustomer(rawInput) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }

  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const customersRef = collection(db, "loyalty_customers");
  const upper = trimmed.toUpperCase();
  const lower = trimmed.toLowerCase();
  const normalizedPhone = normalizePhone(trimmed);

  const queries = [];
  if (upper.startsWith("TERR-")) {
    queries.push(query(customersRef, where("cardCode", "==", upper), limit(1)));
  }
  if (trimmed.includes("@")) {
    queries.push(query(customersRef, where("email", "==", lower), limit(1)));
  }
  if (normalizedPhone.length >= 6) {
    queries.push(
      query(customersRef, where("phone", "==", normalizedPhone), limit(1))
    );
  }
  if (queries.length === 0) {
    queries.push(query(customersRef, where("cardCode", "==", upper), limit(1)));
    queries.push(query(customersRef, where("email", "==", lower), limit(1)));
  }

  for (const q of queries) {
    const snap = await getDocs(q);
    if (!snap.empty) {
      const docSnap = snap.docs[0];
      return { id: docSnap.id, ...docSnap.data() };
    }
  }

  return null;
}

export async function findCustomerByUid(uid) {
  if (!isFirebaseConfigured || !db || !uid) return null;
  const q = query(
    collection(db, "loyalty_customers"),
    where("uid", "==", uid),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const docSnap = snap.docs[0];
  return { id: docSnap.id, ...docSnap.data() };
}

export async function findOrLinkCustomerForAuthUser(user) {
  if (!isFirebaseConfigured || !db || !user) return null;

  const byUid = await findCustomerByUid(user.uid);
  if (byUid) return byUid;

  if (user.email) {
    const byEmail = await findCustomer(user.email);
    if (byEmail) {
      try {
        await updateDoc(doc(db, "loyalty_customers", byEmail.id), {
          uid: user.uid,
          photoURL: user.photoURL || null,
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Si las reglas aún no permiten vincular, igual devolvemos la tarjeta encontrada
      }
      return {
        ...byEmail,
        uid: user.uid,
        photoURL: user.photoURL || byEmail.photoURL || null,
      };
    }
  }

  return null;
}

export async function registerCustomer({
  name,
  email,
  phone,
  acceptsPromos,
  uid = null,
  photoURL = null,
}) {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      "Firebase no está configurado todavía. Completa tus variables VITE_FIREBASE_* en .env."
    );
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  const cleanPhone = normalizePhone(phone);

  if (uid) {
    const existingByUid = await findCustomerByUid(uid);
    if (existingByUid) {
      return { customer: existingByUid, alreadyExists: true };
    }
  }

  const existingByEmail = await findCustomer(cleanEmail);
  if (existingByEmail) {
    return { customer: existingByEmail, alreadyExists: true };
  }

  if (cleanPhone.length >= 6) {
    const existingByPhone = await findCustomer(cleanPhone);
    if (existingByPhone) {
      return { customer: existingByPhone, alreadyExists: true };
    }
  }

  let cardCode = generateCardCode();
  for (let attempt = 0; attempt < 4; attempt++) {
    const collision = await findCustomer(cardCode);
    if (!collision) break;
    cardCode = generateCardCode();
  }

  const newCustomer = {
    cardCode,
    uid: uid || null,
    photoURL: photoURL || null,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    acceptsPromos: Boolean(acceptsPromos),
    stampsCount: 0,
    totalOrders: 0,
    rewardsAvailable: 0,
    rewardsRedeemed: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, "loyalty_customers"), newCustomer);
  return {
    customer: { id: docRef.id, ...newCustomer },
    alreadyExists: false,
  };
}

export async function adminRegisterCustomer({
  name,
  email,
  phone,
  acceptsPromos,
  initialStamps = 0,
  initialRewards = 0,
}) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  const cleanPhone = normalizePhone(phone);

  const existingByEmail = await findCustomer(cleanEmail);
  if (existingByEmail) {
    throw new Error(`Ya existe una tarjeta para ${cleanEmail} (${existingByEmail.cardCode}).`);
  }

  if (cleanPhone.length >= 6) {
    const existingByPhone = await findCustomer(cleanPhone);
    if (existingByPhone) {
      throw new Error(`Ya existe una tarjeta para ese WhatsApp (${existingByPhone.cardCode}).`);
    }
  }

  let cardCode = generateCardCode();
  for (let attempt = 0; attempt < 4; attempt++) {
    const collision = await findCustomer(cardCode);
    if (!collision) break;
    cardCode = generateCardCode();
  }

  const safeStamps = Math.max(0, Math.min(20, Number(initialStamps) || 0));
  const safeRewards = Math.max(0, Math.min(10, Number(initialRewards) || 0));

  const newCustomer = {
    cardCode,
    uid: null,
    photoURL: null,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    acceptsPromos: Boolean(acceptsPromos),
    stampsCount: safeStamps,
    totalOrders: safeStamps,
    rewardsAvailable: safeRewards,
    rewardsRedeemed: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, "loyalty_customers"), newCustomer);
  return { id: docRef.id, ...newCustomer };
}

export function subscribeCustomerById(customerId, onData) {
  if (!isFirebaseConfigured || !db || !customerId) {
    return () => {};
  }

  return onSnapshot(doc(db, "loyalty_customers", customerId), (snap) => {
    if (snap.exists()) {
      onData({ id: snap.id, ...snap.data() });
    }
  });
}

export function subscribeCustomers(onData, onError) {
  if (!isFirebaseConfigured || !db) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, "loyalty_customers"),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
      );
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function addStampToCustomer(customerId, adminUid) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }

  const customerRef = doc(db, "loyalty_customers", customerId);
  const settingsRef = doc(db, "settings", "loyalty");

  const result = await runTransaction(db, async (tx) => {
    const [custSnap, settingsSnap] = await Promise.all([
      tx.get(customerRef),
      tx.get(settingsRef),
    ]);

    if (!custSnap.exists()) {
      throw new Error("El cliente no existe.");
    }

    const stampsRequired = settingsSnap.exists()
      ? Number(settingsSnap.data().stampsRequired) || 10
      : DEFAULT_LOYALTY_SETTINGS.stampsRequired;

    const current = custSnap.data();
    const nextRawStamps = (Number(current.stampsCount) || 0) + 1;
    const unlockedReward = nextRawStamps >= stampsRequired;

    const updatedFields = {
      stampsCount: unlockedReward ? 0 : nextRawStamps,
      totalOrders: (Number(current.totalOrders) || 0) + 1,
      rewardsAvailable:
        (Number(current.rewardsAvailable) || 0) + (unlockedReward ? 1 : 0),
      updatedAt: serverTimestamp(),
    };

    tx.update(customerRef, updatedFields);

    const eventRef = doc(
      collection(db, "loyalty_customers", customerId, "events")
    );
    tx.set(eventRef, {
      type: "stamp",
      delta: 1,
      unlockedReward,
      adminUid: adminUid || "admin",
      createdAt: serverTimestamp(),
    });

    return { unlockedReward, ...updatedFields };
  });

  return result;
}

export async function removeStampFromCustomer(customerId, adminUid) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }

  const customerRef = doc(db, "loyalty_customers", customerId);

  return runTransaction(db, async (tx) => {
    const custSnap = await tx.get(customerRef);
    if (!custSnap.exists()) {
      throw new Error("El cliente no existe.");
    }

    const current = custSnap.data();
    const currentStamps = Number(current.stampsCount) || 0;
    if (currentStamps <= 0) {
      throw new Error("Este cliente no tiene sellos acumulados para restar.");
    }

    const updatedFields = {
      stampsCount: currentStamps - 1,
      totalOrders: Math.max(0, (Number(current.totalOrders) || 0) - 1),
      updatedAt: serverTimestamp(),
    };

    tx.update(customerRef, updatedFields);

    const eventRef = doc(
      collection(db, "loyalty_customers", customerId, "events")
    );
    tx.set(eventRef, {
      type: "stamp",
      delta: -1,
      adminUid: adminUid || "admin",
      createdAt: serverTimestamp(),
    });

    return updatedFields;
  });
}

export async function redeemCustomerReward(customerId, adminUid) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }

  const customerRef = doc(db, "loyalty_customers", customerId);

  return runTransaction(db, async (tx) => {
    const custSnap = await tx.get(customerRef);
    if (!custSnap.exists()) {
      throw new Error("El cliente no existe.");
    }

    const current = custSnap.data();
    const available = Number(current.rewardsAvailable) || 0;
    if (available <= 0) {
      throw new Error("Este cliente no tiene premios disponibles para canjear.");
    }

    const updatedFields = {
      rewardsAvailable: available - 1,
      rewardsRedeemed: (Number(current.rewardsRedeemed) || 0) + 1,
      updatedAt: serverTimestamp(),
    };

    tx.update(customerRef, updatedFields);

    const eventRef = doc(
      collection(db, "loyalty_customers", customerId, "events")
    );
    tx.set(eventRef, {
      type: "redeem",
      delta: -1,
      adminUid: adminUid || "admin",
      createdAt: serverTimestamp(),
    });

    return updatedFields;
  });
}

export async function setCustomerManualPremium(customerId, manualPremium) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }

  await updateDoc(doc(db, "loyalty_customers", customerId), {
    manualPremium: Boolean(manualPremium),
    updatedAt: serverTimestamp(),
  });
}
