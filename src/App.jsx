import { lazy, Suspense, useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { MenuSection } from "./components/MenuSection";
import { LoyaltySection } from "./components/LoyaltySection";
import { RoastingSection } from "./components/RoastingSection";
import { CartDrawer } from "./components/CartDrawer";
import { Footer } from "./components/Footer";
import { ROLES, subscribeAdminAuth } from "./services/authService";
import { subscribeCustomers } from "./services/loyaltyService";
import {
  DEFAULT_PREMIUM_SETTINGS,
  subscribePremiumSettings,
} from "./services/premiumService";
import {
  buildCustomerTabId,
  calculateCartTotals,
  countItemsByDestination,
  formatClpPrice,
  getLegacyDestinationLabel,
} from "./utils/orderUtils";

const AdminPanel = lazy(() => import("./components/admin/AdminPanel"));

const CART_STORAGE_KEY = "terranea_cart_items";
const CUSTOMER_TABS_STORAGE_KEY = "terranea_customer_tabs";
const THEME_STORAGE_KEY = "terranea_theme";

function loadInitialTheme() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "light"
      ? "light"
      : "dark";
  } catch {
    return "dark";
  }
}

function loadInitialCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialCustomerTabs() {
  const initialCart = loadInitialCart();
  let savedTabs = [];

  try {
    const raw = window.localStorage.getItem(CUSTOMER_TABS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        savedTabs = parsed.filter(
          (t) => t && typeof t.id === "string" && typeof t.label === "string"
        );
      }
    }
  } catch {
    savedTabs = [];
  }

  const knownIds = new Set(savedTabs.map((t) => t.id));
  for (const item of initialCart) {
    if (item?.destinationId && !knownIds.has(item.destinationId)) {
      knownIds.add(item.destinationId);
      savedTabs.push({
        id: item.destinationId,
        label:
          item.destinationLabel ||
          getLegacyDestinationLabel(item.destinationId),
      });
    }
  }

  return savedTabs;
}

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash);
  const [authState, setAuthState] = useState({
    user: null,
    role: ROLES.CLIENTE,
    isAdmin: false,
    isDeveloper: false,
    loading: true,
  });
  const [cartItems, setCartItems] = useState(loadInitialCart);
  const [customerTabs, setCustomerTabs] = useState(loadInitialCustomerTabs);
  const [activeDestination, setActiveDestination] = useState(
    () => loadInitialCustomerTabs()[0]?.id || ""
  );
  const [pendingCartPayload, setPendingCartPayload] = useState(undefined);
  const [loyaltyCustomers, setLoyaltyCustomers] = useState([]);
  const [premiumSettings, setPremiumSettings] = useState(
    DEFAULT_PREMIUM_SETTINGS
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [theme, setTheme] = useState(loadInitialTheme);

  const canManageOrders = authState.isAdmin;

  useEffect(() => {
    if (!canManageOrders) return;
    const unsubCust = subscribeCustomers(setLoyaltyCustomers);
    const unsubPrem = subscribePremiumSettings(setPremiumSettings);
    return () => {
      unsubCust();
      unsubPrem();
    };
  }, [canManageOrders]);

  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignorar si storage no está disponible
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  useEffect(() => {
    const unsubscribe = subscribeAdminAuth(setAuthState);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const nextHash = window.location.hash;
      setHash(nextHash);
      if (nextHash.startsWith("#/")) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignorar si storage no está disponible
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CUSTOMER_TABS_STORAGE_KEY,
        JSON.stringify(customerTabs)
      );
    } catch {
      // Ignorar si storage no está disponible
    }
  }, [customerTabs]);

  const appendItemToDestination = (
    tab,
    { product, variantLabel, unitPrice, displayPrice, quantity }
  ) => {
    const itemKey = `${tab.id}__${product.id}__${variantLabel || "default"}`;

    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === itemKey);
      if (existing) {
        return prev.map((i) =>
          i.key === itemKey
            ? {
                ...i,
                quantity: i.quantity + quantity,
                destinationLabel: tab.label,
                loyaltyCustomerId: tab.loyaltyCustomerId || null,
                loyaltyCardCode: tab.loyaltyCardCode || null,
                loyaltyPhone: tab.loyaltyPhone || "",
              }
            : i
        );
      }

      return [
        ...prev,
        {
          key: itemKey,
          destinationId: tab.id,
          destinationLabel: tab.label,
          loyaltyCustomerId: tab.loyaltyCustomerId || null,
          loyaltyCardCode: tab.loyaltyCardCode || null,
          loyaltyPhone: tab.loyaltyPhone || "",
          productId: product.id,
          name: product.name,
          image: product.image,
          variantLabel,
          unitPrice,
          displayPrice,
          quantity,
        },
      ];
    });
  };

  const handleCreateCustomerTab = (input) => {
    const isObject = input && typeof input === "object";
    const rawName = isObject ? input.name : input;
    const linkedCustomer = isObject ? input.loyaltyCustomer : null;

    const cleanName = String(rawName || linkedCustomer?.name || "")
      .trim()
      .slice(0, 50);
    if (!cleanName) return "";

    const existingTab = customerTabs.find((t) =>
      linkedCustomer?.id
        ? t.loyaltyCustomerId === linkedCustomer.id
        : t.label.toLowerCase() === cleanName.toLowerCase()
    );

    const targetTab = existingTab || {
      id: buildCustomerTabId(cleanName),
      label: cleanName,
      loyaltyCustomerId: linkedCustomer?.id || null,
      loyaltyCardCode: linkedCustomer?.cardCode || null,
      loyaltyPhone: linkedCustomer?.phone || "",
    };

    if (!existingTab) {
      setCustomerTabs((prev) => [...prev, targetTab]);
    }
    setActiveDestination(targetTab.id);

    if (pendingCartPayload) {
      appendItemToDestination(targetTab, pendingCartPayload);
      setPendingCartPayload(undefined);
    }

    return targetTab.id;
  };

  const handleAddToCart = (payload) => {
    const activeTab = customerTabs.find((t) => t.id === activeDestination);
    if (!activeTab) {
      setPendingCartPayload(payload);
      const inputEl = document.getElementById("customer-tab-name-input");
      if (inputEl) {
        inputEl.scrollIntoView({ behavior: "smooth", block: "center" });
        inputEl.focus({ preventScroll: true });
      }
      return;
    }

    appendItemToDestination(activeTab, payload);
  };

  const handleUpdateQuantity = (key, nextQuantity) => {
    if (nextQuantity <= 0) {
      setCartItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setCartItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: nextQuantity } : i))
    );
  };

  const handleRemoveItem = (key) => {
    setCartItems((prev) => prev.filter((i) => i.key !== key));
  };

  const handleClearDestination = (destinationId) => {
    setCartItems((prev) =>
      prev.filter((i) => i.destinationId !== destinationId)
    );
    setCustomerTabs((prev) => {
      const next = prev.filter((t) => t.id !== destinationId);
      if (activeDestination === destinationId) {
        setActiveDestination(next[0]?.id || "");
      }
      return next;
    });
  };

  const { totalItems, grandTotal } = calculateCartTotals(cartItems);
  const itemCountsByDestination = countItemsByDestination(cartItems);
  const pendingItemSummary = pendingCartPayload
    ? `${pendingCartPayload.quantity}× ${pendingCartPayload.product.name}${
        pendingCartPayload.variantLabel
          ? ` (${pendingCartPayload.variantLabel})`
          : ""
      }`
    : "";

  const sharedDrawerProps = {
    isOpen: isCartOpen,
    onClose: () => setIsCartOpen(false),
    cartItems,
    customerTabs,
    loyaltyCustomers,
    premiumSettings,
    activeDestination,
    onChangeDestination: setActiveDestination,
    onCreateCustomerTab: handleCreateCustomerTab,
    onUpdateQuantity: handleUpdateQuantity,
    onRemoveItem: handleRemoveItem,
    onClearDestination: handleClearDestination,
  };

  if (hash.startsWith("#/admin")) {
    const queryIndex = hash.indexOf("?");
    const params =
      queryIndex !== -1
        ? new URLSearchParams(hash.slice(queryIndex + 1))
        : new URLSearchParams();
    const initialCardCode = params.get("card") || "";

    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-background text-foreground flex items-center justify-center text-sm text-muted-foreground">
            Cargando panel administrador...
          </div>
        }
      >
        <AdminPanel initialCardCode={initialCardCode} />
      </Suspense>
    );
  }

  if (hash === "#/fidelizacion") {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Navbar
          cartCount={totalItems}
          onOpenCart={canManageOrders ? () => setIsCartOpen(true) : undefined}
          canAccessAdmin={canManageOrders}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />
        <main className="flex-1">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
            <a
              href="#/"
              className="min-h-10.5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-elevated border border-border hover:border-primary/60 text-xs sm:text-sm font-semibold text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              ← Volver al Menú Principal
            </a>
          </div>
          <LoyaltySection />
        </main>
        <Footer canAccessAdmin={canManageOrders} />
        {canManageOrders && <CartDrawer {...sharedDrawerProps} />}
      </div>
    );
  }

  if (hash === "#/nosotros") {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Navbar
          cartCount={totalItems}
          onOpenCart={canManageOrders ? () => setIsCartOpen(true) : undefined}
          canAccessAdmin={canManageOrders}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />
        <main className="flex-1 bg-surface border-t border-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
            <a
              href="#/"
              className="min-h-10.5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-elevated border border-border hover:border-primary/60 text-xs sm:text-sm font-semibold text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              ← Volver al Menú Principal
            </a>
          </div>
          <RoastingSection />
        </main>
        <Footer canAccessAdmin={canManageOrders} />
        {canManageOrders && <CartDrawer {...sharedDrawerProps} />}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Barra de navegación */}
      <Navbar
        cartCount={totalItems}
        onOpenCart={canManageOrders ? () => setIsCartOpen(true) : undefined}
        canAccessAdmin={canManageOrders}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Contenido principal */}
      <main className="flex-1">
        {/* Sección Hero */}
        <Hero />

        {/* Catálogo de menú con filtros */}
        <MenuSection
          canManageOrders={canManageOrders}
          customerTabs={customerTabs}
          loyaltyCustomers={loyaltyCustomers}
          premiumSettings={premiumSettings}
          itemCountsByDestination={itemCountsByDestination}
          activeDestination={activeDestination}
          onChangeDestination={setActiveDestination}
          onCreateCustomerTab={handleCreateCustomerTab}
          onRemoveCustomerTab={handleClearDestination}
          pendingItemSummary={pendingItemSummary}
          onCancelPendingItem={() => setPendingCartPayload(undefined)}
          onAddToCart={canManageOrders ? handleAddToCart : undefined}
          totalCartItems={totalItems}
          onOpenCart={canManageOrders ? () => setIsCartOpen(true) : undefined}
        />
      </main>

      {/* Pie de página */}
      <Footer canAccessAdmin={canManageOrders} />

      {/* Botón flotante de pedido (solo Administrador y Desarrollador) */}
      {canManageOrders && totalItems > 0 && !isCartOpen && (
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-5 right-5 z-40 min-h-12 px-5 py-3 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm shadow-2xl shadow-black/60 flex items-center gap-2.5 cursor-pointer transition-colors"
        >
          <span>Ver Pedidos ({totalItems})</span>
          <span className="px-2 py-0.5 rounded-full bg-background text-primary text-xs font-bold tabular-nums">
            {formatClpPrice(grandTotal)}
          </span>
        </button>
      )}

      {/* Drawer de carrito y resumen por cliente */}
      {canManageOrders && <CartDrawer {...sharedDrawerProps} />}
    </div>
  );
}
