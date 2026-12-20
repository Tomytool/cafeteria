import { useEffect, useState } from "react";
import { isFirebaseConfigured } from "../../lib/firebase";
import {
  loginAdmin,
  loginAdminWithGoogle,
  logoutAdmin,
  ROLES,
  subscribeAdminAuth,
} from "../../services/authService";
import { subscribeMenuItems } from "../../services/menuService";
import { AdminDeveloperTab } from "./AdminDeveloperTab";
import { AdminLoyaltyTab } from "./AdminLoyaltyTab";
import { AdminMenuTab } from "./AdminMenuTab";

export default function AdminPanel({ initialCardCode = "" }) {
  const [authState, setAuthState] = useState({
    user: null,
    role: ROLES.CLIENTE,
    isAdmin: false,
    isDeveloper: false,
    loading: true,
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState(
    initialCardCode ? "loyalty" : "menu"
  );
  const [menuItems, setMenuItems] = useState([]);
  const [emptyInCloud, setEmptyInCloud] = useState(false);

  useEffect(() => {
    const unsub = subscribeAdminAuth(setAuthState);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authState.isAdmin) return;
    const unsub = subscribeMenuItems({
      includeInactive: true,
      useFallbackOnEmpty: false,
      onData: (items, meta) => {
        setMenuItems(items);
        setEmptyInCloud(Boolean(meta?.emptyInCloud));
      },
    });
    return () => unsub();
  }, [authState.isAdmin]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError("");
    setSigningIn(true);
    try {
      await loginAdmin(email, password);
    } catch (err) {
      setLoginError(
        err.message || "Credenciales inválidas o sin rol autorizado."
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoginError("");
    setSigningIn(true);
    try {
      await loginAdminWithGoogle();
    } catch (err) {
      setLoginError(
        err.message || "No pudimos verificar tu cuenta de Google."
      );
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Cabecera */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
          <div className="flex items-center gap-4">
            <img
              src="./logo-terranea.svg"
              alt="Terránea"
              className="theme-logo h-12 w-auto object-contain"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-subtitle text-xs uppercase tracking-widest text-primary">
                  Panel de Gestión
                </span>
                {authState.isAdmin && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-primary/20 text-primary border border-primary/40">
                    Rol: {authState.role}
                  </span>
                )}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl uppercase tracking-wide text-foreground">
                Menú, Fidelización &amp; Perfiles
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="#/"
              className="min-h-10.5 inline-flex items-center px-4 py-2 rounded-full bg-surface-elevated border border-border hover:border-primary/60 text-xs sm:text-sm font-semibold text-foreground"
            >
              ← Volver a la Carta
            </a>
            {authState.isAdmin && (
              <button
                type="button"
                onClick={logoutAdmin}
                className="min-h-10.5 px-4 py-2 rounded-full bg-red-950/60 border border-red-500/40 hover:bg-red-900/60 text-xs sm:text-sm font-semibold text-red-200 cursor-pointer"
              >
                Cerrar Sesión
              </button>
            )}
          </div>
        </div>

        {!isFirebaseConfigured ? (
          <div className="rounded-3xl bg-surface border border-primary/40 p-8 text-center space-y-3 max-w-xl mx-auto">
            <h2 className="font-display text-2xl uppercase text-foreground">
              Falta conectar Firebase
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Crea el archivo <code className="font-mono text-primary">.env</code> a partir de <code className="font-mono text-primary">.env.example</code> con las credenciales de tu proyecto <strong>cafeteria-terranea</strong> para habilitar el acceso de administrador y desarrollador.
            </p>
          </div>
        ) : authState.loading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            Verificando rol de acceso...
          </div>
        ) : !authState.isAdmin ? (
          <div className="max-w-md mx-auto rounded-3xl bg-surface border border-border p-6 sm:p-8 shadow-xl space-y-5">
            <div>
              <h2 className="font-display text-2xl uppercase tracking-wide text-foreground">
                Acceso Administrador / Desarrollador
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {authState.user
                  ? `Tu cuenta (${authState.user.email}) tiene rol "cliente" y solo tiene acceso a la web pública y tu tarjeta de fidelización.`
                  : 'Solo cuentas con rol "administrador" o "desarrollador" pueden editar el menú o gestionar beneficios.'}
              </p>
            </div>

            {loginError && (
              <div
                role="alert"
                className="rounded-xl bg-red-950/60 border border-red-500/40 px-4 py-3 text-xs sm:text-sm text-red-200"
              >
                {loginError}
              </div>
            )}

            {authState.user ? (
              <div className="flex flex-col gap-3">
                <a
                  href="#/fidelizacion"
                  onClick={() => {
                    window.location.hash = "#fidelizacion";
                  }}
                  className="w-full min-h-11 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold"
                >
                  Ir a mi Tarjeta de Cliente
                </a>
                <button
                  type="button"
                  onClick={logoutAdmin}
                  className="w-full min-h-11 rounded-full bg-surface-elevated border border-border text-sm font-semibold text-foreground cursor-pointer"
                >
                  Cerrar sesión e ingresar con otra cuenta
                </button>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4 text-sm">
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={handleGoogleLogin}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-full bg-white hover:bg-obsidian-100 disabled:opacity-50 text-obsidian-950 font-semibold text-sm flex items-center justify-center gap-2.5 border border-obsidian-200 transition-colors cursor-pointer"
                >
                  Ingresar con Google
                </button>

                <div className="relative flex items-center py-1">
                  <div className="grow border-t border-border" />
                  <span className="mx-3 text-[12px] text-muted-foreground uppercase tracking-wider">
                    o con correo
                  </span>
                  <div className="grow border-t border-border" />
                </div>

                <div>
                  <label htmlFor="admin-email" className="block text-foreground/90 mb-1 font-medium">
                    Correo autorizado
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label htmlFor="admin-password" className="block text-foreground/90 mb-1 font-medium">
                    Contraseña
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full min-h-12 py-3 rounded-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-primary-foreground font-bold cursor-pointer"
                >
                  {signingIn ? "Verificando..." : "Ingresar al Panel"}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Pestañas del panel según rol */}
            <div
              role="tablist"
              aria-label="Secciones de administración"
              className="inline-flex flex-wrap gap-1 p-1 rounded-2xl sm:rounded-full bg-surface-elevated border border-border"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "menu"}
                onClick={() => setActiveTab("menu")}
                className={`min-h-10 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === "menu"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Menú &amp; Precios ({menuItems.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "loyalty"}
                onClick={() => setActiveTab("loyalty")}
                className={`min-h-10 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === "loyalty"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Fidelización en Caja
              </button>
              {authState.isDeveloper && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "developer"}
                  onClick={() => setActiveTab("developer")}
                  className={`min-h-10 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === "developer"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Desarrollador &amp; Roles
                </button>
              )}
            </div>

            {activeTab === "menu" && (
              <AdminMenuTab items={menuItems} emptyInCloud={emptyInCloud} />
            )}
            {activeTab === "loyalty" && (
              <AdminLoyaltyTab
                adminUid={authState.user?.uid}
                isDeveloper={authState.isDeveloper}
                initialCardCode={initialCardCode}
              />
            )}
            {activeTab === "developer" && authState.isDeveloper && (
              <AdminDeveloperTab currentUid={authState.user?.uid} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
