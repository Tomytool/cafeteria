import { useEffect, useState } from "react";
import {
  ROLES,
  subscribeAllUsers,
  updateUserRole,
} from "../../services/authService";

const ROLE_LABELS = new Map([
  [ROLES.CLIENTE, "Cliente (Solo lectura / Fidelización)"],
  [ROLES.ADMINISTRADOR, "Administrador (CRUD Menú & Fidelización)"],
  [ROLES.DESARROLLADOR, "Desarrollador (Acceso Total & Roles)"],
]);

export function AdminDeveloperTab({ currentUid }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [busyUid, setBusyUid] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const unsub = subscribeAllUsers(setUsers, (err) => setError(err.message));
    return () => unsub();
  }, []);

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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="search"
          aria-label="Buscar usuario por nombre, correo o rol"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar usuario por correo, nombre o rol..."
          className="min-h-[44px] px-4 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary flex-1 max-w-md"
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
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary/20 text-primary border border-primary/40">
                          Tú
                        </span>
                      )}
                      {!active && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-950/60 text-red-200 border border-red-500/40">
                          Suspendido
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {u.email}
                    </p>
                    <p className="text-[11px] font-mono text-muted-foreground/70 truncate">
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
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-input border border-border text-xs font-semibold text-foreground focus:outline-none focus:border-primary disabled:opacity-60"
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
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-surface-elevated border border-border hover:border-primary/60 text-xs font-semibold text-foreground cursor-pointer"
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
    </div>
  );
}
