import { useState } from "react";
import { menuCategories, products as defaultProducts } from "../../data/products";

const PRESET_TAGS = [
  "De Autor",
  "Favorito",
  "Vegano",
  "Orgánico",
  "Japonés",
  "Artesanal",
  "Frío",
  "De Temporada",
];

const EXTRA_OPTIMIZED_IMAGES = [
  "./menu/comida/sandwich-artesanal.webp",
  "./menu/bebidas-frias/affogato.webp",
  "./menu/bebidas-frias/matcha-latte-frio.webp",
  "./menu/bebidas-frias/cafe-helado.webp",
  "./menu/bebidas-frias/coca-cola-lata.webp",
  "./menu/bebidas-frias/coca-cola-zero.webp",
  "./menu/bebidas-frias/jugos-ama-organicos.webp",
];

const EXISTING_IMAGES = Array.from(
  new Set([
    ...EXTRA_OPTIMIZED_IMAGES,
    ...defaultProducts.map((p) => p.image).filter(Boolean),
  ])
);

function getNextCorrelativeCode(items, categoryId) {
  let maxNumber = 0;
  for (const entry of items) {
    if (entry.category !== categoryId) continue;
    const numeric = Number.parseInt(
      String(entry.code || "").replace(/[^\d]/g, ""),
      10
    );
    if (Number.isFinite(numeric) && numeric > maxNumber) {
      maxNumber = numeric;
    }
  }
  return String(maxNumber + 1).padStart(2, "0");
}

export function MenuItemModal({
  item,
  items = [],
  nextSortOrder,
  onClose,
  onSave,
}) {
  const isEditing = Boolean(item);
  const initialHasVariants = Boolean(item?.variants?.length);
  const initialCategory = item?.category || menuCategories[0].id;

  const [form, setForm] = useState({
    id: item?.id || "",
    code: item?.code || getNextCorrelativeCode(items, initialCategory),
    name: item?.name || "",
    category: initialCategory,
    description: item?.description || "",
    price: item?.price || "$",
    hasVariants: initialHasVariants,
    simplePrice: item?.variants?.[0]?.price || "$2.500",
    doublePrice: item?.variants?.[1]?.price || "$3.200",
    image: item?.image || "./menu/bebidas-calientes/espresso.webp",
    tags: item?.tags || [],
    isActive: item ? item.isActive !== false : true,
    sortOrder: item?.sortOrder ?? nextSortOrder ?? 99,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const toggleTag = (tag) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        ...form,
        variants: form.hasVariants
          ? [
              { label: "Simple", price: form.simplePrice },
              { label: "Doble", price: form.doublePrice },
            ]
          : null,
      };
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || "Error al guardar el producto.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-item-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-surface border border-border p-6 sm:p-7 text-foreground shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar modal"
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-muted-foreground hover:text-primary hover:bg-surface-elevated cursor-pointer"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>

        <h3
          id="admin-item-modal-title"
          className="font-display text-2xl uppercase tracking-wide text-foreground pr-10 mb-5"
        >
          {isEditing ? `Editar: ${item.name}` : "Agregar Alternativa al Menú"}
        </h3>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl bg-red-950/60 border border-red-500/40 px-4 py-2.5 text-xs text-red-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="item-name" className="block text-foreground/90 mb-1 font-medium">
                Nombre del producto *
              </label>
              <input
                id="item-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="item-code" className="block text-foreground/90 mb-1 font-medium">
                Código {!isEditing && <span className="text-[11px] text-primary">(Auto)</span>}
              </label>
              <input
                id="item-code"
                type="text"
                readOnly={!isEditing}
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-border font-mono focus:outline-none ${
                  isEditing
                    ? "bg-input text-foreground focus:border-primary"
                    : "bg-surface-elevated text-primary font-bold cursor-not-allowed"
                }`}
              />
            </div>
          </div>

          <div
            className={`grid grid-cols-1 gap-3 ${
              form.category === "comida" ? "sm:grid-cols-2" : ""
            }`}
          >
            <div>
              <label htmlFor="item-category" className="block text-foreground/90 mb-1 font-medium">
                Categoría *
              </label>
              <select
                id="item-category"
                value={form.category}
                onChange={(e) => {
                  const nextCategory = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    category: nextCategory,
                    code: isEditing
                      ? prev.code
                      : getNextCorrelativeCode(items, nextCategory),
                  }));
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
              >
                {menuCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.code} — {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {form.category === "comida" && (
              <div>
                <label htmlFor="item-order" className="block text-foreground/90 mb-1 font-medium">
                  Orden
                </label>
                <input
                  id="item-order"
                  type="number"
                  min={1}
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="item-desc" className="block text-foreground/90 mb-1 font-medium">
              Descripción *
            </label>
            <textarea
              id="item-desc"
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-input border border-border text-foreground focus:outline-none focus:border-primary"
            />
          </div>

          {/* Precio único o Simple/Doble */}
          <div className="p-3.5 rounded-xl bg-surface-elevated border border-border space-y-3">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm font-medium">
              <input
                type="checkbox"
                checked={form.hasVariants}
                onChange={(e) =>
                  setForm({ ...form, hasVariants: e.target.checked })
                }
                className="w-4 h-4 accent-[#D6A66C]"
              />
              Tiene dos tamaños (Simple / Doble)
            </label>

            {form.hasVariants ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="item-simple" className="block text-xs text-muted-foreground mb-1">
                    Precio Simple *
                  </label>
                  <input
                    id="item-simple"
                    type="text"
                    required
                    value={form.simplePrice}
                    onChange={(e) =>
                      setForm({ ...form, simplePrice: e.target.value })
                    }
                    placeholder="$2.300"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label htmlFor="item-double" className="block text-xs text-muted-foreground mb-1">
                    Precio Doble *
                  </label>
                  <input
                    id="item-double"
                    type="text"
                    required
                    value={form.doublePrice}
                    onChange={(e) =>
                      setForm({ ...form, doublePrice: e.target.value })
                    }
                    placeholder="$2.800"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label htmlFor="item-price" className="block text-xs text-muted-foreground mb-1">
                  Precio *
                </label>
                <input
                  id="item-price"
                  type="text"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="$4.600"
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-input border border-border text-foreground focus:outline-none focus:border-primary"
                />
              </div>
            )}
          </div>

          {/* Imagen con vista previa en vivo */}
          <div className="space-y-2">
            <label htmlFor="item-image" className="block text-foreground/90 font-medium">
              Imagen (ruta local o URL)
            </label>
            <div className="flex items-start gap-3">
              <img
                src={form.image || "./hero-barista.webp"}
                alt={form.name || "Vista previa"}
                width={76}
                height={76}
                className="w-[76px] h-[76px] rounded-xl object-cover bg-surface-elevated border border-border shrink-0"
              />
              <div className="flex-1 space-y-2 min-w-0">
                <input
                  id="item-image"
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="./menu/mocktails/super-tonic.webp"
                  className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-input border border-border text-foreground text-xs font-mono focus:outline-none focus:border-primary"
                />
                <select
                  aria-label="Seleccionar imagen existente del proyecto"
                  value={EXISTING_IMAGES.includes(form.image) ? form.image : ""}
                  onChange={(e) => {
                    if (e.target.value) setForm({ ...form, image: e.target.value });
                  }}
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-surface-elevated border border-border text-xs text-muted-foreground focus:outline-none focus:border-primary"
                >
                  <option value="">O elige una foto ya optimizada del menú...</option>
                  {EXISTING_IMAGES.map((imgPath) => (
                    <option key={imgPath} value={imgPath}>
                      {imgPath}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Etiquetas */}
          <div>
            <span className="block text-foreground/90 mb-2 font-medium">
              Etiquetas
            </span>
            <div className="flex flex-wrap gap-2">
              {PRESET_TAGS.map((tag) => {
                const active = form.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-surface-elevated text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visible en menú */}
          <label className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="w-4 h-4 accent-[#D6A66C]"
            />
            Mostrar producto en la carta pública
          </label>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 py-2 rounded-full bg-surface-elevated border border-border text-foreground text-sm font-semibold hover:bg-obsidian-700 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-6 py-2 rounded-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-primary-foreground text-sm font-bold cursor-pointer"
            >
              {saving ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
