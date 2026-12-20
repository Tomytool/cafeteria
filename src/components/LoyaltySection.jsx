import { useEffect, useRef, useState } from "react";
import { isFirebaseConfigured } from "../lib/firebase";
import {
  loginUserWithEmail,
  logoutUser,
  registerUserWithEmail,
  signInWithGoogle,
  subscribeUserAuth,
} from "../services/authService";
import {
  DEFAULT_LOYALTY_SETTINGS,
  findCustomer,
  findOrLinkCustomerForAuthUser,
  registerCustomer,
  subscribeCustomerById,
  subscribeLoyaltySettings,
} from "../services/loyaltyService";
import { LoyaltyCardDisplay } from "./LoyaltyCardDisplay";

const SAVED_CARD_KEY = "terranea_loyalty_card_code";

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

const AUTH_ERROR_MESSAGES = new Map([
  [
    "auth/popup-closed-by-user",
    "Cerraste la ventana de Google antes de completar el ingreso.",
  ],
  [
    "auth/email-already-in-use",
    "Ese correo ya tiene una cuenta. Usa la pestaña 'Ya tengo Tarjeta' para ingresar.",
  ],
  ["auth/invalid-credential", "Correo o contraseña incorrectos."],
  ["auth/wrong-password", "Correo o contraseña incorrectos."],
  [
    "auth/user-not-found",
    "No existe una cuenta con ese correo. Inscríbete en 'Crear Cuenta'.",
  ],
  [
    "auth/invalid-email",
    "Ingresa un correo electrónico válido (ej: nombre@hotmail.com).",
  ],
  ["auth/weak-password", "La contraseña debe tener al menos 6 caracteres."],
  [
    "auth/operation-not-allowed",
    "El ingreso con correo y contraseña no está habilitado en Firebase Authentication.",
  ],
  [
    "auth/too-many-requests",
    "Demasiados intentos seguidos. Espera unos minutos e intenta nuevamente.",
  ],
  [
    "auth/network-request-failed",
    "Error de conexión. Verifica tu internet e intenta nuevamente.",
  ],
]);

function formatAuthError(err) {
  const code = err?.code || "";
  return (
    AUTH_ERROR_MESSAGES.get(code) ||
    err?.message ||
    "No pudimos completar la autenticación."
  );
}

function validateRegistrationInput({ name, email, phone, password }) {
  const cleanName = String(name || "").trim();
  if (cleanName.length < 2 || cleanName.length > 100) {
    return "Ingresa tu nombre completo (mínimo 2 caracteres).";
  }

  const cleanEmail = String(email || "").trim().toLowerCase();
  if (
    cleanEmail.length > 150 ||
    !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(cleanEmail)
  ) {
    return "Ingresa un correo electrónico válido (Gmail, Hotmail, Outlook, etc.).";
  }

  const phoneDigits = String(phone || "").replace(/[^\d]/g, "");
  if (phoneDigits.length < 8 || String(phone || "").trim().length > 30) {
    return "Ingresa un número de WhatsApp válido (mínimo 8 dígitos).";
  }

  if (String(password || "").length < 6) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }

  return "";
}

export function LoyaltySection() {
  const [mode, setMode] = useState("register");
  const [settings, setSettings] = useState(DEFAULT_LOYALTY_SETTINGS);
  const [authUser, setAuthUser] = useState(null);
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const registeringEmailRef = useRef(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    acceptsPromos: true,
  });
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  const [lookupInput, setLookupInput] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeLoyaltySettings(setSettings);
    return () => unsubscribe();
  }, []);

  const activeCustomerId = customer?.id;
  useEffect(() => {
    if (!activeCustomerId) return;
    const unsubscribe = subscribeCustomerById(activeCustomerId, setCustomer);
    return () => unsubscribe();
  }, [activeCustomerId]);

  useEffect(() => {
    const unsubscribe = subscribeUserAuth(async (user) => {
      setAuthUser(user);
      if (!user) {
        setPendingGoogleUser(null);
        const savedCode = window.localStorage.getItem(SAVED_CARD_KEY);
        if (savedCode && isFirebaseConfigured) {
          findCustomer(savedCode)
            .then((found) => {
              if (found) setCustomer(found);
            })
            .catch(() => {});
        }
        return;
      }

      if (registeringEmailRef.current) {
        return;
      }

      try {
        const linked = await findOrLinkCustomerForAuthUser(user);
        if (linked) {
          setCustomer(linked);
          setPendingGoogleUser(null);
          window.localStorage.setItem(SAVED_CARD_KEY, linked.cardCode);
        } else {
          setPendingGoogleUser(user);
          setFormData((prev) => ({
            ...prev,
            name: user.displayName || prev.name,
            email: user.email || prev.email,
          }));
        }
      } catch {
        // Mantiene estado actual si hay error transitorio
      }
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleAuth = async () => {
    setError("");
    setNotice("");
    setIsSubmitting(true);
    try {
      const user = await signInWithGoogle();
      const existing = await findOrLinkCustomerForAuthUser(user);
      if (existing) {
        setCustomer(existing);
        setPendingGoogleUser(null);
        window.localStorage.setItem(SAVED_CARD_KEY, existing.cardCode);
        setNotice(
          `¡Hola ${existing.name}! Cargamos tu Tarjeta Digital Terránea.`
        );
      } else {
        setPendingGoogleUser(user);
        setMode("register");
        setFormData((prev) => ({
          ...prev,
          name: user.displayName || prev.name,
          email: user.email || prev.email,
        }));
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteGoogleProfile = async (event) => {
    event.preventDefault();
    if (!pendingGoogleUser) return;
    setError("");
    setNotice("");
    setIsSubmitting(true);

    try {
      const { customer: created } = await registerCustomer({
        name: formData.name || pendingGoogleUser.displayName || "Cliente Terránea",
        email: pendingGoogleUser.email,
        phone: formData.phone,
        acceptsPromos: formData.acceptsPromos,
        uid: pendingGoogleUser.uid,
        photoURL: pendingGoogleUser.photoURL,
      });
      setCustomer(created);
      setPendingGoogleUser(null);
      window.localStorage.setItem(SAVED_CARD_KEY, created.cardCode);
      setNotice("¡Bienvenido al Club Terránea! Tu tarjeta digital ya está activa.");
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterWithEmail = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    const validationError = validateRegistrationInput(formData);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    registeringEmailRef.current = true;

    try {
      const cleanName = formData.name.trim();
      const cleanEmail = formData.email.trim().toLowerCase();

      const user = await registerUserWithEmail(
        cleanEmail,
        formData.password,
        cleanName
      );
      const { customer: created, alreadyExists } = await registerCustomer({
        name: cleanName,
        email: cleanEmail,
        phone: formData.phone,
        acceptsPromos: formData.acceptsPromos,
        uid: user.uid,
      });
      setPendingGoogleUser(null);
      setCustomer(created);
      window.localStorage.setItem(SAVED_CARD_KEY, created.cardCode);
      setNotice(
        alreadyExists
          ? "Ya estabas inscrito en el Club Terránea. Vinculamos tu cuenta."
          : "¡Bienvenido al Club Terránea! Tu cuenta y tarjeta digital ya están listas."
      );
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      registeringEmailRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleLoginWithEmail = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);

    try {
      const user = await loginUserWithEmail(loginData.email, loginData.password);
      const linked = await findOrLinkCustomerForAuthUser(user);
      if (linked) {
        setCustomer(linked);
        window.localStorage.setItem(SAVED_CARD_KEY, linked.cardCode);
      } else {
        setPendingGoogleUser(user);
        setMode("register");
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLookup = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);

    try {
      const found = await findCustomer(lookupInput);
      if (!found) {
        setError(
          "No encontramos una tarjeta con ese código, correo o WhatsApp."
        );
        return;
      }
      setCustomer(found);
      window.localStorage.setItem(SAVED_CARD_KEY, found.cardCode);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClearCard = () => {
    setCustomer(null);
    setNotice("");
    setError("");
    window.localStorage.removeItem(SAVED_CARD_KEY);
  };

  const handleLogout = async () => {
    await logoutUser();
    handleClearCard();
    setPendingGoogleUser(null);
  };

  return (
    <section
      id="fidelizacion"
      aria-labelledby="loyalty-heading"
      className="py-8 sm:py-12 bg-background relative scroll-mt-20"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
          <span className="font-subtitle text-sm sm:text-base tracking-widest text-primary uppercase block mb-2">
            Club Terránea
          </span>
          <h2
            id="loyalty-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-display font-normal text-foreground tracking-wide uppercase"
          >
            Tarjeta de Fidelización &amp; Promociones
          </h2>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            Inscríbete con tu cuenta de Google o correo para recibir promociones y acumular{" "}
            <strong className="text-primary">{settings.stampsRequired} sellos</strong>{" "}
            por tus pedidos. Al completar tu tarjeta ganas{" "}
            <strong className="text-foreground">{settings.rewardTitle}</strong>.
          </p>
        </div>

        {!isFirebaseConfigured && (
          <div
            role="status"
            className="mb-8 rounded-2xl border border-primary/40 bg-surface-elevated p-4 text-xs sm:text-sm text-oak-200 max-w-2xl mx-auto text-center"
          >
            Proyecto Firebase <strong>cafeteria-terranea</strong> listo para conectar: agrega tus credenciales en <code className="font-mono text-primary">.env</code> para activar Google Auth y las tarjetas en la nube.
          </div>
        )}

        {customer ? (
          <div className="max-w-2xl mx-auto space-y-4">
            {notice && (
              <div
                role="status"
                className="rounded-xl bg-matcha-950 border border-matcha-500/50 px-4 py-3 text-sm text-matcha-300 text-center"
              >
                {notice}
              </div>
            )}
            <LoyaltyCardDisplay
              customer={customer}
              settings={settings}
              authUser={authUser}
              onChangeCard={handleClearCard}
              onLogout={handleLogout}
            />
          </div>
        ) : pendingGoogleUser ? (
          <div className="max-w-xl mx-auto rounded-3xl bg-surface border border-border p-6 sm:p-8 shadow-xl space-y-5">
            <div className="flex items-center gap-3.5 pb-4 border-b border-border">
              {pendingGoogleUser.photoURL && (
                <img
                  src={pendingGoogleUser.photoURL}
                  alt={pendingGoogleUser.displayName || "Usuario Google"}
                  width={48}
                  height={48}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-border"
                />
              )}
              <div className="min-w-0">
                <p className="text-xs text-primary font-semibold uppercase tracking-wider">
                  Cuenta conectada
                </p>
                <p className="font-semibold text-foreground truncate">
                  {pendingGoogleUser.displayName || pendingGoogleUser.email}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {pendingGoogleUser.email}
                </p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-950/60 border border-red-500/40 px-4 py-3 text-xs sm:text-sm text-red-200"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleCompleteGoogleProfile} className="space-y-4 text-sm">
              <div>
                <label htmlFor="google-phone" className="block text-foreground/90 mb-1 font-medium">
                  Tu WhatsApp para validar en barra *
                </label>
                <input
                  id="google-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="+56 9 1234 5678"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-ring"
                />
              </div>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-elevated border border-border cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.acceptsPromos}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      acceptsPromos: e.target.checked,
                    })
                  }
                  className="mt-0.5 w-4 h-4 accent-primary rounded cursor-pointer shrink-0"
                />
                <span className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Quiero recibir promociones, lanzamientos de carta y beneficios exclusivos de{" "}
                  <strong className="text-foreground">Terránea Coffee Bar</strong>.
                </span>
              </label>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 min-h-12 py-3 rounded-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-primary-foreground font-bold tracking-wide transition-colors cursor-pointer"
                >
                  {isSubmitting ? "Activando..." : "Activar mi Tarjeta Digital"}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="min-h-12 px-5 py-3 rounded-full bg-surface-elevated border border-border text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Usar otra cuenta
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="max-w-xl mx-auto rounded-3xl bg-surface border border-border p-6 sm:p-8 shadow-xl">
            {/* Selector Inscripción / Ya tengo Tarjeta */}
            <div
              role="tablist"
              aria-label="Opciones de tarjeta de fidelización"
              className="grid grid-cols-2 gap-2 p-1 rounded-full bg-surface-elevated border border-border mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`min-h-11 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  mode === "register"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Inscribirme
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "lookup"}
                onClick={() => {
                  setMode("lookup");
                  setError("");
                }}
                className={`min-h-11 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  mode === "lookup"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Ya tengo Tarjeta
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl bg-red-950/60 border border-red-500/40 px-4 py-3 text-xs sm:text-sm text-red-200"
              >
                {error}
              </div>
            )}

            {/* Botón Google Sign-In */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleGoogleAuth}
              className="w-full min-h-12 px-4 py-3 rounded-full bg-white hover:bg-obsidian-100 disabled:opacity-50 text-obsidian-950 font-semibold text-sm flex items-center justify-center gap-3 border border-obsidian-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <GoogleIcon />
              {mode === "register"
                ? "Inscribirme con Google"
                : "Ingresar con Google"}
            </button>

            <div className="relative my-5 flex items-center">
              <div className="grow border-t border-border" />
              <span className="mx-3 text-xs text-muted-foreground uppercase tracking-wider">
                {mode === "register" ? "o con tu correo" : "o con correo / código"}
              </span>
              <div className="grow border-t border-border" />
            </div>

            {mode === "register" ? (
              <form onSubmit={handleRegisterWithEmail} className="space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="loyalty-name" className="block text-foreground/90 mb-1 font-medium">
                      Nombre completo *
                    </label>
                    <input
                      id="loyalty-name"
                      type="text"
                      required
                      minLength={2}
                      autoComplete="name"
                      placeholder="Ej. Camila Rojas"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-ring"
                    />
                  </div>

                  <div>
                    <label htmlFor="loyalty-phone" className="block text-foreground/90 mb-1 font-medium">
                      WhatsApp *
                    </label>
                    <input
                      id="loyalty-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="+56 9 1234 5678"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-ring"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="loyalty-email" className="block text-foreground/90 mb-1 font-medium">
                      Correo electrónico *
                    </label>
                    <input
                      id="loyalty-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="camila@correo.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-ring"
                    />
                  </div>

                  <div>
                    <label htmlFor="loyalty-password" className="block text-foreground/90 mb-1 font-medium">
                      Contraseña *
                    </label>
                    <input
                      id="loyalty-password"
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      placeholder="Mínimo 6 caracteres"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-ring"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-elevated border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.acceptsPromos}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        acceptsPromos: e.target.checked,
                      })
                    }
                    className="mt-0.5 w-4 h-4 accent-primary rounded cursor-pointer shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    Quiero recibir promociones, lanzamientos de carta y beneficios exclusivos de{" "}
                    <strong className="text-foreground">Terránea Coffee Bar</strong>.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-12 py-3 rounded-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-primary-foreground font-bold tracking-wide transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
                >
                  {isSubmitting
                    ? "Creando tu cuenta y tarjeta..."
                    : "Inscribirme y Obtener Tarjeta"}
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                <form onSubmit={handleLoginWithEmail} className="space-y-3.5 text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="login-email" className="block text-foreground/90 mb-1 font-medium">
                        Correo
                      </label>
                      <input
                        id="login-email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="tu@correo.com"
                        value={loginData.email}
                        onChange={(e) =>
                          setLoginData({ ...loginData, email: e.target.value })
                        }
                        className="w-full min-h-11 px-4 py-2 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label htmlFor="login-password" className="block text-foreground/90 mb-1 font-medium">
                        Contraseña
                      </label>
                      <input
                        id="login-password"
                        type="password"
                        required
                        autoComplete="current-password"
                        value={loginData.password}
                        onChange={(e) =>
                          setLoginData({ ...loginData, password: e.target.value })
                        }
                        className="w-full min-h-11 px-4 py-2 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full min-h-11 py-2.5 rounded-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-primary-foreground font-bold cursor-pointer"
                  >
                    Iniciar Sesión y Ver Tarjeta
                  </button>
                </form>

                <form
                  onSubmit={handleLookup}
                  className="pt-5 border-t border-border space-y-3 text-sm"
                >
                  <label htmlFor="loyalty-lookup" className="block text-xs text-muted-foreground">
                    ¿Solo quieres revisar tus sellos rápido? Ingresa tu código o WhatsApp:
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="loyalty-lookup"
                      type="text"
                      required
                      placeholder="Ej. TERR-4829 o +569..."
                      value={lookupInput}
                      onChange={(e) => setLookupInput(e.target.value)}
                      className="flex-1 min-h-11 px-4 py-2 rounded-xl bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="min-h-11 px-5 py-2 rounded-xl bg-surface-elevated border border-border hover:border-primary/60 text-foreground font-semibold cursor-pointer"
                    >
                      Buscar
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
