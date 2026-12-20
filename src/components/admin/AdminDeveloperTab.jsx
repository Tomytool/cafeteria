import { useEffect, useState } from "react";
import {
  ROLES,
  subscribeAllUsers,
  updateUserRole,
} from "../../services/authService";
import {
  DEFAULT_BUSINESS_HOURS,
  HOURS_DAYS,
  subscribeBusinessHours,
  updateBusinessHours,
} from "../../services/hoursService";
import {
  DEFAULT_PREMIUM_SETTINGS,
  subscribePremiumSettings,
  updatePremiumSettings,
} from "../../services/premiumService";
import { AnimatedSuccessPopup } from "./AnimatedSuccessPopup";

const ROLE_LABELS = new Map([
  [ROLES.CLIENTE, "Cliente (Solo lectura / Fidelización)"],
  [ROLES.ADMINISTRADOR, "Administrador (CRUD Menú & Fidelización)"],
  [ROLES.DESARROLLADOR, "Desarrollador (Acceso Total & Roles)"],
]);

export function AdminDeveloperTab({ currentUid }) {
  const [users, setUsers] = useState([]);
  const [hours, setHours] = useState(DEFAULT_BUSINESS_HOURS);
  const [savingHours, setSavingHours] = useState(false);
  const [premiumConfig, setPremiumConfig] = useState(DEFAULT_PREMIUM_SETTINGS);
  const [savingPremium, setSavingPremium] = useState(false);
  const [successPopup, setSuccessPopup] = useState(undefined);
  const [search, setSearch] = useState("");
  const [busyUid, setBusyUid] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubUsers = subscribeAllUsers(setUsers, (err) => setError(err.message));
    const unsubHours = subscribeBusinessHours(setHours);
    const unsubPremium = subscribePremiumSettings(setPremiumConfig);
    return () => {
      unsubUsers();
      unsubHours();
      unsubPremium();
    };
  }, []);

  const handleSaveHours = async (event) => {
    event.preventDefault();
    setError("");
    setFeedback("");
    setSavingHours(true);
    try {
      await updateBusinessHours(hours);
      setSuccessPopup({
        title: "¡Horario Actualizado!",
        message: "Horario de atención del footer actualizado correctamente.",
      });
    } catch (err) {
      setError(err.message || "No se pudo actualizar el horario.");
    } finally {
      setSavingHours(false);
    }
  };

  const handleSavePremium = async (event) => {
    event.preventDefault();
    setError("");
    setFeedback("");
    setSavingPremium(true);
    try {
      await updatePremiumSettings(premiumConfig);
      setSuccessPopup({
        title: "¡Criterio Premium Actualizado!",
        message:
          "Las reglas internas para clasificar Clientes Premium fueron guardadas.",
      });
    } catch (err) {
      setError(err.message || "No se pudo guardar el criterio de Clientes Premium.");
    } finally {
      setSavingPremium(false);
    }
  };

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${u.displayName || ""} ${u.email || ""} ${u.role || ""} ${u.uid || ""}`
      .toLowerCase()
      .includes(q);
  });

  const handleRoleChange = async (user, nextRole) => {
    setError("");
    setFeedback("");
    setBusyUid(user.id);
    try {
      await updateUserRole(user.id, nextRole, user.active !== false);
      setFeedback(
        `Rol de ${user.email} actualizado a "${nextRole}".`
      );
    } catch (err) {
      setError(err.message || "No se pudo actualizar el rol.");
    } finally {
      setBusyUid("");
    }
  };

  const handleToggleActive = async (user) => {
    setError("");
    setFeedback("");
    setBusyUid(user.id);
    try {
      const nextActive = user.active === false;
      await updateUserRole(user.id, user.role || ROLES.CLIENTE, nextActive);
      setFeedback(
        `Usuario ${user.email} ${nextActive ? "activado" : "suspendido"}.`
      );
    } catch (err) {
      setError(err.message || "No se pudo actualizar el estado.");
    } finally {
      setBusyUid("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-surface border border-primary/40 p-5 space-y-2">
        <span className="font-subtitle text-xs uppercase tracking-widest text-primary">
          Modo Desarrollador · Control Total
        </span>
        <h3 className="font-display text-xl sm:text-2xl uppercase tracking-wide text-foreground">
          Gestión de Perfiles, Roles y Ediciones Especiales
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
          Como <strong className="text-primary">Desarrollador</strong> tienes acceso completo a todas las pestañas de Administrador, más el control para promover o cambiar el rol de cualquier cuenta (<code className="font-mono text-primary">cliente</code>, <code className="font-mono text-primary">administrador</code>, <code className="font-mono text-primary">desarrollador</code>).
        </p>
      </div>

      {/* Editor de Horario de Atención del Footer */}
      <form
        onSubmit={handleSaveHours}
        className="rounded-2xl bg-surface border border-border p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="font-subtitle text-xs uppercase tracking-widest text-primary block">
              Configuración del Footer
            </span>
            <h4 className="font-display text-lg uppercase tracking-wide text-foreground">
              Horario de Atención
            </h4>
          </div>
          <button
            type="submit"
            disabled={savingHours}
            className="min-h-10 px-5 py-2 rounded-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-primary-foreground text-xs sm:text-sm font-bold cursor-pointer self-start sm:self-auto"
          >
            {savingHours ? "Guardando..." : "Guardar Horario"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {HOURS_DAYS.map((day) => {
            const entry = hours[day.key] || {
              hours: day.defaultHours,
              visible: true,
            };
            const isVisible = entry.visible !== false;

            return (
              <div
                key={day.key}
                className="rounded-xl bg-background/50 border border-border/70 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`hours-${day.key}`}
                    className="text-xs font-semibold text-foreground"
                  >
                    {day.label}
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-[12px] text-foreground/85 cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={isVisible}
                      onChange={(e) =>
                        setHours((prev) => ({
                          ...prev,
                          [day.key]: {
                            ...entry,
                            visible: e.target.checked,
                          },
                        }))
                      }
                      className="w-3.5 h-3.5 accent-primary rounded"
                    />
                    Mostrar
                  </label>
                </div>
                <input
                  id={`hours-${day.key}`}
                  type="text"
                  required={isVisible}
                  disabled={!isVisible}
                  maxLength={60}
                  value={entry.hours}
                  onChange={(e) =>
                    setHours((prev) => ({
                      ...prev,
                      [day.key]: {
                        ...entry,
                        hours: e.target.value,
                      },
                    }))
                  }
                  placeholder={day.defaultHours}
                  className="w-full min-h-10 px-3 py-1.5 rounded-lg bg-input border border-border text-sm text-foreground tabular-nums focus:outline-none focus:border-primary disabled:opacity-45 disabled:cursor-not-allowed"
                />
              </div>
            );
          })}
        </div>
      </form>

      {/* Criterio de Clientes Premium (exclusivo Desarrollador, visible internamente) */}
      <form
        onSubmit={handleSavePremium}
        className="rounded-2xl bg-surface border border-border p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="font-subtitle text-xs uppercase tracking-widest text-primary block">
              Fidelización Interna · Solo Admin &amp; Desarrollador
            </span>
            <h4 className="font-display text-lg uppercase tracking-wide text-foreground">
              Criterio de Clientes Premium
            </h4>
          </div>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-foreground/90 cursor-pointer">
              <input
                type="checkbox"
                checked={premiumConfig.enabled !== false}
                onChange={(e) =>
                  setPremiumConfig({
                    ...premiumConfig,
                    enabled: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-primary rounded"
              />
              Regla activa
            </label>
            <button
              type="submit"
              disabled={savingPremium}
              className="min-h-10 px-5 py-2 rounded-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-primary-foreground text-xs sm:text-sm font-bold cursor-pointer"
            >
              {savingPremium ? "Guardando..." : "Guardar Criterio"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4">
            <label
              htmlFor="prem-mode"
              className="block text-xs font-medium text-muted-foreground mb-1"
            >
              Modo de evaluación
            </label>
            <select
              id="prem-mode"
              value={premiumConfig.evaluationMode}
              onChange={(e) =>
                setPremiumConfig({
                  ...premiumConfig,
                  evaluationMode: e.target.value,
                })
              }
              className="w-full min-h-10.5 px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground focus:outline-none focus:border-primary"
            >
              <option value="rolling_days">
                Últimos N días (frecuencia reciente)
              </option>
              <option value="historical">
                Acumulado histórico total
              </option>
            </select>
          </div>

          {premiumConfig.evaluationMode === "rolling_days" && (
            <div className="lg:col-span-2">
              <label
                htmlFor="prem-days"
                className="block text-xs font-medium text-muted-foreground mb-1"
              >
                Últimos N días
              </label>
              <input
                id="prem-days"
                type="number"
                min={1}
                max={365}
                value={premiumConfig.windowDays}
                onChange={(e) =>
                  setPremiumConfig({
                    ...premiumConfig,
                    windowDays: Number(e.target.value),
                  })
                }
                className="w-full min-h-10.5 px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground tabular-nums focus:outline-none focus:border-primary"
              />
            </div>
          )}

          <div className="lg:col-span-2">
            <label
              htmlFor="prem-orders"
              className="block text-xs font-medium text-muted-foreground mb-1"
            >
              Mínimo X compras
            </label>
            <input
              id="prem-orders"
              type="number"
              min={0}
              max={10000}
              value={premiumConfig.minOrders}
              onChange={(e) =>
                setPremiumConfig({
                  ...premiumConfig,
                  minOrders: Number(e.target.value),
                })
              }
              className="w-full min-h-10.5 px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="prem-spent"
              className="block text-xs font-medium text-muted-foreground mb-1"
            >
              Mínimo $Y pesos (CLP)
            </label>
            <input
              id="prem-spent"
              type="number"
              min={0}
              step={500}
              value={premiumConfig.minSpent}
              onChange={(e) =>
                setPremiumConfig({
                  ...premiumConfig,
                  minSpent: Number(e.target.value),
                })
              }
              className="w-full min-h-10.5 px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div
            className={
              premiumConfig.evaluationMode === "rolling_days"
                ? "lg:col-span-2"
                : "lg:col-span-4"
            }
          >
            <label
              htmlFor="prem-match"
              className="block text-xs font-medium text-muted-foreground mb-1"
            >
              Condición
            </label>
            <select
              id="prem-match"
              value={premiumConfig.matchType}
              onChange={(e) =>
                setPremiumConfig({
                  ...premiumConfig,
                  matchType: e.target.value,
                })
              }
              className="w-full min-h-10.5 px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground focus:outline-none focus:border-primary"
            >
              <option value="any">Compras O Pesos</option>
              <option value="all">Compras Y Pesos</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="prem-benefit"
            className="block text-xs font-medium text-muted-foreground mb-1"
          >
            Nota / Beneficio interno visible en la ficha del cliente
          </label>
          <input
            id="prem-benefit"
            type="text"
            maxLength={160}
            value={premiumConfig.benefitLabel}
            onChange={(e) =>
              setPremiumConfig({
                ...premiumConfig,
                benefitLabel: e.target.value,
              })
            }
            placeholder="Ej: 10% dcto. en barra o shot extra de cortesía"
            className="w-full min-h-10.5 px-3.5 py-2 rounded-xl bg-input border border-border text-sm text-foreground focus:outline-none focus:border-primary"
          />
        </div>
      </form>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="search"
          aria-label="Buscar usuario por nombre, correo o rol"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar usuario por correo, nombre o rol..."
          className="min-h-11 px-4 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary flex-1 max-w-md"
        />
        <span className="text-xs text-muted-foreground tabular-nums">
          {users.length} {users.length === 1 ? "usuario registrado" : "usuarios registrados"}
        </span>
      </div>

      {feedback && (
        <div role="status" className="rounded-xl bg-matcha-950 border border-matcha-500/50 px-4 py-2.5 text-xs sm:text-sm text-matcha-300">
          {feedback}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl bg-red-950/60 border border-red-500/40 px-4 py-2.5 text-xs sm:text-sm text-red-200">
          {error}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-muted-foreground">
          Aún no hay perfiles en la colección <code className="font-mono text-primary">users</code> o ninguno coincide con la búsqueda.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((u) => {
            const isSelf = u.id === currentUid;
            const isBusy = busyUid === u.id;
            const active = u.active !== false;
            return (
              <div
                key={u.id}
                className="rounded-2xl bg-surface border border-border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {u.photoURL ? (
                    <img
                      src={u.photoURL}
                      alt={u.displayName || u.email}
                      width={44}
                      height={44}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border border-border shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-surface-elevated border border-border flex items-center justify-center text-xs font-bold text-primary shrink-0">
                      {(u.displayName || u.email || "U").slice(0, 2).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-semibold text-sm sm:text-base text-foreground truncate">
                        {u.displayName || "Sin nombre"}
                      </h4>
                      {isSelf && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary/20 text-primary border border-primary/40">
                          Tú
                        </span>
                      )}
                      {!active && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-950/60 text-red-200 border border-red-500/40">
                          Suspendido
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {u.email}
                    </p>
                    <p className="text-[12px] font-mono text-muted-foreground/70 truncate">
                      UID: {u.id}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label={`Cambiar rol de ${u.email}`}
                    disabled={isBusy || isSelf}
                    value={u.role || ROLES.CLIENTE}
                    onChange={(e) => handleRoleChange(u, e.target.value)}
                    className="min-h-10 px-3 py-1.5 rounded-xl bg-input border border-border text-xs font-semibold text-foreground focus:outline-none focus:border-primary disabled:opacity-60"
                  >
                    {Array.from(ROLE_LABELS.entries()).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>

                  {!isSelf && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(u)}
                      className="min-h-10 px-3 py-1.5 rounded-xl bg-surface-elevated border border-border hover:border-primary/60 text-xs font-semibold text-foreground cursor-pointer"
                    >
                      {active ? "Suspender" : "Activar"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <AnimatedSuccessPopup
        isOpen={Boolean(successPopup)}
        title={successPopup?.title}
        message={successPopup?.message}
        onClose={() => setSuccessPopup(undefined)}
      />
    </div>
  );
}
