import { useState } from "react";
import { menuCategories } from "../../data/products";
import {
  deleteMenuItem,
  saveMenuItem,
  seedDefaultMenu,
} from "../../services/menuService";
import { AdminMenuCard } from "./AdminMenuCard";
import { MenuItemModal } from "./MenuItemModal";

export function AdminMenuTab({ items, emptyInCloud }) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("todos");
  const [modalItem, setModalItem] = useState(undefined);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const filtered = items.filter((item) => {
    if (categoryFilter !== "todos" && item.category !== categoryFilter) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${item.name} ${item.description} ${item.code}`.toLowerCase().includes(q);
  });

  const handleSeed = async () => {
    setError("");
    setFeedback("");
    setSeeding(true);
    try {
      await seedDefaultMenu();
      setFeedback("Se importaron los 29 productos base a Firestore.");
    } catch (err) {
      setError(err.message || "Error al importar el catálogo inicial.");
    } finally {
      setSeeding(false);
    }
  };

  const handleToggleActive = async (item) => {
    setError("");
    try {
      await saveMenuItem({ ...item, isActive: item.isActive === false });
    } catch (err) {
      setError(err.message || "No se pudo actualizar el estado.");
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`¿Eliminar "${item.name}" del menú?`)) return;
    setError("");
    try {
      await deleteMenuItem(item.id);
      setFeedback(`"${item.name}" fue eliminado del menú.`);
    } catch (err) {
      setError(err.message || "No se pudo eliminar el producto.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Barra superior de acciones */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <input
            type="search"
            aria-label="Buscar producto para editar"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar producto..."
            className="min-h-[44px] px-4 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary flex-1 max-w-xs"
          />
          <select
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground focus:outline-none focus:border-primary"
          >
            <option value="todos">Todas las categorías ({items.length})</option>
            {menuCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {emptyInCloud && (
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="min-h-[44px] px-4 py-2 rounded-full bg-surface-elevated border border-primary/60 text-primary hover:bg-obsidian-700 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {seeding ? "Importando..." : "Importar 29 Productos Base"}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setModalItem(undefined);
              setIsModalOpen(true);
            }}
            className="min-h-[44px] px-5 py-2 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground text-xs sm:text-sm font-bold cursor-pointer"
          >
            + Nuevo Producto
          </button>
        </div>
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

      {/* Lista CRUD */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-muted-foreground">
          {emptyInCloud
            ? "Tu colección menu_items en Firestore está vacía. Haz clic en 'Importar 29 Productos Base' para cargarla."
            : "No hay productos que coincidan con tu búsqueda."}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <AdminMenuCard
              key={item.id}
              item={item}
              onEdit={(selected) => {
                setModalItem(selected);
                setIsModalOpen(true);
              }}
              onToggleActive={handleToggleActive}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {isModalOpen && (
        <MenuItemModal
          item={modalItem}
          items={items}
          nextSortOrder={items.length + 1}
          onClose={() => setIsModalOpen(false)}
          onSave={async (payload) => {
            await saveMenuItem(payload);
            setFeedback(
              modalItem
                ? `"${payload.name}" actualizado correctamente.`
                : `"${payload.name}" agregado al menú.`
            );
          }}
        />
      )}
    </div>
  );
}
