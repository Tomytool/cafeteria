import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { menuCategories, products as fallbackProducts } from "../data/products";
import { db, isFirebaseConfigured } from "../lib/firebase";

const CATEGORY_LABEL_MAP = new Map(
  menuCategories.map((cat) => [cat.id, cat.label])
);

const DEFAULT_FALLBACK_ITEMS = fallbackProducts.map((item, idx) => ({
  ...item,
  isActive: true,
  sortOrder: idx + 1,
}));

export function subscribeMenuItems({
  onData,
  onError,
  includeInactive = false,
  useFallbackOnEmpty = true,
}) {
  if (!isFirebaseConfigured || !db) {
    onData(DEFAULT_FALLBACK_ITEMS, { source: "local", emptyInCloud: false });
    return () => {};
  }

  const menuQuery = query(
    collection(db, "menu_items"),
    orderBy("sortOrder", "asc")
  );

  return onSnapshot(
    menuQuery,
    (snapshot) => {
      if (snapshot.empty) {
        onData(useFallbackOnEmpty ? DEFAULT_FALLBACK_ITEMS : [], {
          source: "cloud",
          emptyInCloud: true,
        });
        return;
      }

      const items = snapshot.docs
        .map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        .filter((item) => includeInactive || item.isActive !== false);

      onData(items, { source: "cloud", emptyInCloud: false });
    },
    (error) => {
      if (onError) onError(error);
      onData(useFallbackOnEmpty ? DEFAULT_FALLBACK_ITEMS : [], {
        source: "local",
        emptyInCloud: false,
      });
    }
  );
}

export async function seedDefaultMenu() {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }

  const batch = writeBatch(db);
  fallbackProducts.forEach((product, idx) => {
    const ref = doc(db, "menu_items", product.id);
    batch.set(ref, {
      code: product.code,
      name: product.name,
      category: product.category,
      categoryLabel: product.categoryLabel,
      description: product.description,
      price: product.price,
      variants: product.variants ?? null,
      image: product.image,
      tags: product.tags ?? [],
      featured: Boolean(product.featured),
      isActive: true,
      sortOrder: idx + 1,
      updatedAt: serverTimestamp(),
    });
  });

  await batch.commit();
}

export async function saveMenuItem(item) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }

  const id =
    item.id ||
    `${item.category}-${item.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

  const cleanedVariants =
    Array.isArray(item.variants) && item.variants.length > 0
      ? item.variants
          .filter((v) => v.label?.trim() && v.price?.trim())
          .map((v) => ({ label: v.label.trim(), price: v.price.trim() }))
      : null;

  const computedPrice =
    cleanedVariants && cleanedVariants.length > 0
      ? cleanedVariants.map((v) => v.price).join(" / ")
      : item.price.trim();

  const payload = {
    code: item.code?.trim() || "01",
    name: item.name.trim(),
    category: item.category,
    categoryLabel:
      CATEGORY_LABEL_MAP.get(item.category) ?? item.categoryLabel ?? "Menú",
    description: item.description.trim(),
    price: computedPrice,
    variants: cleanedVariants,
    image: item.image?.trim() || "./hero-barista.webp",
    tags: Array.isArray(item.tags) ? item.tags : [],
    featured: Boolean(item.featured),
    isActive: item.isActive !== false,
    sortOrder: Number(item.sortOrder) || 99,
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, "menu_items", id), payload, { merge: true });
  return id;
}

export async function deleteMenuItem(itemId) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }
  await deleteDoc(doc(db, "menu_items", itemId));
}
