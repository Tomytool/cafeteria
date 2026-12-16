import { lazy, Suspense, useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { MenuSection } from "./components/MenuSection";
import { LoyaltySection } from "./components/LoyaltySection";
import { RoastingSection } from "./components/RoastingSection";
import { CartDrawer } from "./components/CartDrawer";
import { Footer } from "./components/Footer";
import { ROLES, subscribeAdminAuth } from "./services/authService";
import { calculateCartTotals, formatClpPrice } from "./utils/orderUtils";

const AdminPanel = lazy(() => import("./components/admin/AdminPanel"));

const CART_STORAGE_KEY = "terranea_cart_items";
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
  const [activeDestination, setActiveDestination] = useState("mesa-1");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [theme, setTheme] = useState(loadInitialTheme);

  const canManageOrders = authState.isAdmin;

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

  const handleAddToCart = ({
    product,
    variantLabel,
    unitPrice,
    displayPrice,
    quantity,
  }) => {
    const itemKey = `${activeDestination}__${product.id}__${variantLabel || "default"}`;

    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === itemKey);
      if (existing) {
        return prev.map((i) =>
          i.key === itemKey
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }

      return [
        ...prev,
        {
          key: itemKey,
          destinationId: activeDestination,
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
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const { totalItems, grandTotal } = calculateCartTotals(cartItems);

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
        {canManageOrders && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cartItems}
            activeDestination={activeDestination}
            onChangeDestination={setActiveDestination}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearDestination={handleClearDestination}
            onClearCart={handleClearCart}
          />
        )}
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
        {canManageOrders && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cartItems}
            activeDestination={activeDestination}
            onChangeDestination={setActiveDestination}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearDestination={handleClearDestination}
            onClearCart={handleClearCart}
          />
        )}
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
          activeDestination={activeDestination}
          onChangeDestination={setActiveDestination}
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
          <span>Ver Pedido ({totalItems})</span>
          <span className="px-2 py-0.5 rounded-full bg-background text-primary text-xs font-bold tabular-nums">
            {formatClpPrice(grandTotal)}
          </span>
        </button>
      )}

      {/* Drawer de carrito y resumen por mesa */}
      {canManageOrders && (
        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cartItems={cartItems}
          activeDestination={activeDestination}
          onChangeDestination={setActiveDestination}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearDestination={handleClearDestination}
          onClearCart={handleClearCart}
        />
      )}
    </div>
  );
}
