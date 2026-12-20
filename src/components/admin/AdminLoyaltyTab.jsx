import { useEffect, useState } from "react";
import {
  addStampToCustomer,
  adminRegisterCustomer,
  DEFAULT_LOYALTY_SETTINGS,
  redeemCustomerReward,
  removeStampFromCustomer,
  subscribeCustomers,
  subscribeLoyaltySettings,
  updateLoyaltySettings,
} from "../../services/loyaltyService";
import {
  DEFAULT_PREMIUM_SETTINGS,
  evaluateCustomerPremium,
  subscribePremiumSettings,
} from "../../services/premiumService";
import { formatClpPrice } from "../../utils/orderUtils";
import { AnimatedSuccessPopup } from "./AnimatedSuccessPopup";
import { CustomerHistoryModal } from "./CustomerHistoryModal";
import { QrScannerModal } from "./QrScannerModal";

export function AdminLoyaltyTab({
  adminUid,
  isDeveloper = false,
  initialCardCode = "",
}) {
  const [customers, setCustomers] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_LOYALTY_SETTINGS);
  const [premiumSettings, setPremiumSettings] = useState(
    DEFAULT_PREMIUM_SETTINGS
  );
  const [search, setSearch] = useState(initialCardCode);
  const [onlyPremiumFilter, setOnlyPremiumFilter] = useState(false);
  const [historyCustomerId, setHistoryCustomerId] = useState("");
  const [autoStampOnScan, setAutoStampOnScan] = useState(true);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    acceptsPromos: true,
    initialStamps: 1,
    initialRewards: 0,
  });
  const [busyId, setBusyId] = useState("");
  const [feedback, setFeedback] = useState("");
  const [stampPopup, setStampPopup] = useState(undefined);
  const [error, setError] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    const unsubCust = subscribeCustomers(setCustomers, (err) =>
      setError(err.message)
    );
    const unsubSet = subscribeLoyaltySettings(setSettings);
    const unsubPrem = subscribePremiumSettings(setPremiumSettings);
    return () => {
      unsubCust();
      unsubSet();
      unsubPrem();
    };
  }, []);

  const premiumEvalById = new Map(
    customers.map((c) => [c.id, evaluateCustomerPremium(c, premiumSettings)])
  );
  const totalPremiumCount = Array.from(premiumEvalById.values()).filter(
    (e) => e.isPremium
  ).length;

  const filtered = customers.filter((c) => {
    if (onlyPremiumFilter && !premiumEvalById.get(c.id)?.isPremium) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${c.cardCode} ${c.name} ${c.email} ${c.phone}`
      .toLowerCase()
      .includes(q);
  });

  const activeHistoryCustomer = historyCustomerId
    ? customers.find((c) => c.id === historyCustomerId)
    : undefined;

  const handleAddStamp = async (customer) => {
    setError("");
    setFeedback("");
    setBusyId(customer.id);
    try {
      const res = await addStampToCustomer(customer.id, adminUid);
      setStampPopup({
        title: res.unlockedReward ? "¡Premio Desbloqueado!" : "¡Sello Sumado!",
        message: res.unlockedReward
          ? `¡${customer.name} completó la tarjeta y desbloqueó un premio!`
          : `Sello sumado a ${customer.name} (${res.stampsCount}/${settings.stampsRequired}).`,
      });
    } catch (err) {
      setError(err.message || "Error al sumar sello.");
    } finally {
      setBusyId("");
    }
  };

  const handleRemoveStamp = async (customer) => {
    setError("");
    setFeedback("");
    setBusyId(customer.id);
    try {
      const res = await removeStampFromCustomer(customer.id, adminUid);
      setStampPopup({
        title: "Sello Descontado",
        message: `Se restó 1 sello a ${customer.name} (${res.stampsCount}/${settings.stampsRequired}).`,
      });
    } catch (err) {
      setError(err.message || "Error al restar sello.");
    } finally {
      setBusyId("");
    }
  };

  const handleRedeem = async (customer) => {
    setError("");
    setFeedback("");
    setBusyId(customer.id);
    try {
      await redeemCustomerReward(customer.id, adminUid);
      setFeedback(`Premio canjeado para ${customer.name}.`);
    } catch (err) {
      setError(err.message || "Error al canjear premio.");
    } finally {
      setBusyId("");
    }
  };

  const handleQrDetected = async (cardCode) => {
    setSearch(cardCode);
    setError("");
    setFeedback("");

    const matched = customers.find(
      (c) => (c.cardCode || "").toUpperCase() === cardCode.toUpperCase()
    );
    if (!matched) {
      setError(`No se encontró ningún cliente con el código ${cardCode}.`);
      return;
    }

    if (autoStampOnScan) {
      await handleAddStamp(matched);
    } else {
      setFeedback(
        `Tarjeta ${matched.cardCode} (${matched.name}) encontrada. Presiona +1 Sello para registrar.`
      );
    }
  };

  const handleSaveSettings = async (event) => {
    event.preventDefault();
    setError("");
    setFeedback("");
    setSavingSettings(true);
    try {
      await updateLoyaltySettings(settings);
      setFeedback("Reglas de fidelización actualizadas.");
    } catch (err) {
      setError(err.message || "No se pudo guardar la configuración.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAdminCreateCustomer = async (event) => {
    event.preventDefault();
    setError("");
    setFeedback("");
    setBusyId("create-customer");
    try {
      const created = await adminRegisterCustomer(newCustomer);
      setFeedback(
        `Cliente ${created.name} inscrito (${created.cardCode}) con ${created.stampsCount} sellos y ${created.rewardsAvailable} premios.`
      );
      setSearch(created.cardCode);
      setNewCustomer({
        name: "",
        email: "",
        phone: "",
        acceptsPromos: true,
        initialStamps: 1,
        initialRewards: 0,
      });
      setIsRegisterOpen(false);
    } catch (err) {
      setError(err.message || "No se pudo registrar al cliente.");
    } finally {
      setBusyId("");
    }
  };

  const exportPromoSubscribers = () => {
    const subs = customers.filter((c) => c.acceptsPromos);
    const rows = [
      ["Codigo", "Nombre", "Email", "WhatsApp", "Sellos", "PedidosTotales"],
      ...subs.map((c) => [
        c.cardCode,
        `"${(c.name || "").replace(/"/g, '""')}"`,
        c.email,
        c.phone,
        c.stampsCount || 0,
        c.totalOrders || 0,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "clientes-promociones-terranea.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Configuración del programa */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-2xl bg-surface border border-border p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-3">
          <label htmlFor="cfg-stamps" className="block text-xs font-medium text-muted-foreground mb-1">
            Sellos para premio
          </label>
          <input
            id="cfg-stamps"
            type="number"
            min={3}
            max={20}
            value={settings.stampsRequired}
            onChange={(e) =>
              setSettings({ ...settings, stampsRequired: Number(e.target.value) })
            }
            className="w-full min-h-10.5 px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground focus:outline-none focus:border-primary"
          />
        </div>
        <div className="md:col-span-6">
          <label htmlFor="cfg-reward" className="block text-xs font-medium text-muted-foreground mb-1">
            Descripción del premio
          </label>
          <input
            id="cfg-reward"
            type="text"
            value={settings.rewardTitle}
            onChange={(e) =>
              setSettings({ ...settings, rewardTitle: e.target.value })
            }
            className="w-full min-h-10.5 px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground focus:outline-none focus:border-primary"
          />
        </div>
        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={savingSettings}
            className="w-full min-h-10.5 px-4 py-2 rounded-xl bg-surface-elevated border border-primary/60 text-primary hover:bg-obsidian-700 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            {savingSettings ? "Guardando..." : "Guardar Regla"}
          </button>
        </div>
      </form>

      {/* Buscador de clientes, escáner QR y exportación */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
            <input
              type="search"
              aria-label="Buscar cliente por código, nombre, email o WhatsApp"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por código (TERR-...), email o WhatsApp..."
              className="min-h-11 px-4 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary flex-1 max-w-md"
            />
            <button
              type="button"
              onClick={() => setIsScannerOpen(true)}
              className="min-h-11 inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground text-xs sm:text-sm font-bold cursor-pointer shrink-0"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 7V5a2 2 0 0 1 2-2h2" />
                <path d="M17 3h2a2 2 0 0 1 2 2v2" />
                <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
                <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
                <rect width="7" height="7" x="7" y="7" rx="1" />
                <path d="M17 17h.01" />
              </svg>
              Escanear QR
            </button>
            <button
              type="button"
              aria-pressed={onlyPremiumFilter}
              onClick={() => setOnlyPremiumFilter((prev) => !prev)}
              className={`min-h-11 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer shrink-0 ${
                onlyPremiumFilter
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-surface-elevated border-border text-foreground hover:border-primary/60"
              }`}
            >
              ★ Premium ({totalPremiumCount})
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIsRegisterOpen((prev) => !prev)}
              className="min-h-11 px-4 py-2 rounded-full bg-surface-elevated border border-primary/60 hover:bg-obsidian-700 text-xs sm:text-sm font-semibold text-primary cursor-pointer"
            >
              {isRegisterOpen ? "Cerrar Registro" : "+ Registrar Cliente"}
            </button>
            <button
              type="button"
              onClick={exportPromoSubscribers}
              className="min-h-11 px-4 py-2 rounded-full bg-surface-elevated border border-border hover:border-primary/60 text-xs sm:text-sm font-semibold text-foreground cursor-pointer"
            >
              Exportar Promos CSV ({customers.filter((c) => c.acceptsPromos).length})
            </button>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={autoStampOnScan}
            onChange={(e) => setAutoStampOnScan(e.target.checked)}
            className="w-4 h-4 accent-primary rounded"
          />
          Sumar +1 sello automáticamente apenas la cámara lea el QR
        </label>

        {isRegisterOpen && (
          <form
            onSubmit={handleAdminCreateCustomer}
            className="rounded-2xl bg-surface border border-primary/40 p-5 space-y-4 text-sm"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-display text-lg uppercase tracking-wide text-foreground">
                Inscribir Cliente y Asignar Beneficio Inicial
              </h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="adm-cust-name" className="block text-xs text-muted-foreground mb-1">
                  Nombre completo *
                </label>
                <input
                  id="adm-cust-name"
                  type="text"
                  required
                  minLength={2}
                  value={newCustomer.name}
                  onChange={(e) =>
                    setNewCustomer({ ...newCustomer, name: e.target.value })
                  }
                  className="w-full min-h-10 px-3 py-2 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label htmlFor="adm-cust-email" className="block text-xs text-muted-foreground mb-1">
                  Correo *
                </label>
                <input
                  id="adm-cust-email"
                  type="email"
                  required
                  value={newCustomer.email}
                  onChange={(e) =>
                    setNewCustomer({ ...newCustomer, email: e.target.value })
                  }
                  className="w-full min-h-10 px-3 py-2 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label htmlFor="adm-cust-phone" className="block text-xs text-muted-foreground mb-1">
                  WhatsApp *
                </label>
                <input
                  id="adm-cust-phone"
                  type="tel"
                  required
                  value={newCustomer.phone}
                  onChange={(e) =>
                    setNewCustomer({ ...newCustomer, phone: e.target.value })
                  }
                  className="w-full min-h-10 px-3 py-2 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div>
                <label htmlFor="adm-cust-stamps" className="block text-xs text-muted-foreground mb-1">
                  Sellos iniciales (beneficio)
                </label>
                <input
                  id="adm-cust-stamps"
                  type="number"
                  min={0}
                  max={20}
                  value={newCustomer.initialStamps}
                  onChange={(e) =>
                    setNewCustomer({
                      ...newCustomer,
                      initialStamps: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-10 px-3 py-2 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label htmlFor="adm-cust-rewards" className="block text-xs text-muted-foreground mb-1">
                  Premios de regalo iniciales
                </label>
                <input
                  id="adm-cust-rewards"
                  type="number"
                  min={0}
                  max={10}
                  value={newCustomer.initialRewards}
                  onChange={(e) =>
                    setNewCustomer({
                      ...newCustomer,
                      initialRewards: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-10 px-3 py-2 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-muted-foreground pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newCustomer.acceptsPromos}
                  onChange={(e) =>
                    setNewCustomer({
                      ...newCustomer,
                      acceptsPromos: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-primary"
                />
                Acepta promociones
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="submit"
                disabled={busyId === "create-customer"}
                className="min-h-10.5 px-6 py-2 rounded-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-primary-foreground text-xs sm:text-sm font-bold cursor-pointer"
              >
                {busyId === "create-customer"
                  ? "Creando tarjeta..."
                  : "Crear Tarjeta de Cliente"}
              </button>
            </div>
          </form>
        )}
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

      {/* Lista de clientes */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-muted-foreground">
          Aún no hay clientes inscritos o ninguno coincide con la búsqueda.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((customer) => {
            const isBusy = busyId === customer.id;
            const hasReward = (Number(customer.rewardsAvailable) || 0) > 0;
            const premEval = premiumEvalById.get(customer.id);
            const isPremium = Boolean(premEval?.isPremium);
            const totalSpent = Number(customer.totalSpent) || 0;

            return (
              <div
                key={customer.id}
                className={`rounded-2xl bg-surface border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isPremium ? "border-primary/60" : "border-border"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-surface-elevated border border-border font-mono text-xs text-primary font-semibold">
                      {customer.cardCode}
                    </span>
                    <h4 className="font-display text-lg uppercase tracking-wide text-foreground">
                      {customer.name}
                    </h4>
                    {isPremium && (
                      <span
                        title={premiumSettings.benefitLabel || "Cliente Premium"}
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-primary/20 border border-primary/50 text-primary"
                      >
                        ★ Premium
                      </span>
                    )}
                    {customer.acceptsPromos && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-matcha-950 border border-matcha-500/40 text-matcha-300">
                        Promos
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {customer.email} · {customer.phone}
                  </p>
                  <p className="text-xs text-foreground/90 pt-1">
                    Sellos:{" "}
                    <strong className="text-primary tabular-nums">
                      {customer.stampsCount || 0} / {settings.stampsRequired}
                    </strong>{" "}
                    · Pedidos totales:{" "}
                    <strong className="tabular-nums">{customer.totalOrders || 0}</strong>{" "}
                    · Consumo caja:{" "}
                    <strong className="tabular-nums">
                      {formatClpPrice(totalSpent)}
                    </strong>{" "}
                    · Premios disponibles:{" "}
                    <strong className={hasReward ? "text-matcha-300" : ""}>
                      {customer.rewardsAvailable || 0}
                    </strong>
                  </p>
                  {isPremium && premiumSettings.benefitLabel && (
                    <p className="text-[12px] font-medium text-primary">
                      Beneficio Premium: {premiumSettings.benefitLabel}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setHistoryCustomerId(customer.id)}
                    className="min-h-10 px-4 py-2 rounded-full bg-surface-elevated border border-border hover:border-primary/60 text-xs sm:text-sm font-semibold text-foreground cursor-pointer"
                  >
                    Historial
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleAddStamp(customer)}
                    className="min-h-10 px-4 py-2 rounded-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-primary-foreground text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    +1 Sello
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || (Number(customer.stampsCount) || 0) <= 0}
                    onClick={() => handleRemoveStamp(customer)}
                    className="min-h-10 px-4 py-2 rounded-full bg-surface-elevated border border-border hover:border-red-500/60 disabled:opacity-40 text-xs sm:text-sm font-semibold text-foreground hover:text-red-200 cursor-pointer disabled:cursor-not-allowed"
                  >
                    -1 Sello
                  </button>
                  {hasReward && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRedeem(customer)}
                      className="min-h-10 px-4 py-2 rounded-full bg-matcha-100 hover:bg-white disabled:opacity-50 text-matcha-800 text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      Canjear Premio
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {isScannerOpen && (
        <QrScannerModal
          onClose={() => setIsScannerOpen(false)}
          onDetected={handleQrDetected}
        />
      )}
      {activeHistoryCustomer && (
        <CustomerHistoryModal
          customer={activeHistoryCustomer}
          premiumSettings={premiumSettings}
          isDeveloper={isDeveloper}
          onClose={() => setHistoryCustomerId("")}
        />
      )}
      <AnimatedSuccessPopup
        isOpen={Boolean(stampPopup)}
        title={stampPopup?.title}
        message={stampPopup?.message}
        onClose={() => setStampPopup(undefined)}
      />
    </div>
  );
}
