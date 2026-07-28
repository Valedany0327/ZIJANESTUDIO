"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2, Pencil, Trash2, X } from "lucide-react";
import { formatCOP } from "@/lib/utils";

interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  line: string;
  category: string;
  price: number;
  compareAtPrice: number | null;
  size: string;
  description: string;
  highlights: string[];
  concern: string[];
  hairType: string[];
  image: string;
  stock: number;
  weightGrams: number;
  featured: boolean;
  active: boolean;
}

type FormState = Omit<Product, "highlights" | "concern" | "hairType" | "compareAtPrice"> & {
  highlights: string;
  concern: string;
  hairType: string;
  compareAtPrice: string;
};

const empty: FormState = {
  id: "", slug: "", name: "", brand: "Kérastase", line: "", category: "Shampoo",
  price: 0, compareAtPrice: "", size: "", description: "", highlights: "", concern: "",
  hairType: "", image: "/products/placeholder.jpg", stock: 0, weightGrams: 300,
  featured: false, active: true,
};

export default function ProductManager({ products }: { products: Product[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openNew() {
    setError(null);
    setEditing({ ...empty });
  }
  function openEdit(p: Product) {
    setError(null);
    setEditing({
      ...p,
      compareAtPrice: p.compareAtPrice?.toString() ?? "",
      highlights: p.highlights.join(", "),
      concern: p.concern.join(", "),
      hairType: p.hairType.join(", "),
    });
  }

  async function save() {
    if (!editing) return;
    setSaving(true);
    setError(null);
    const payload = {
      slug: editing.slug,
      name: editing.name,
      brand: editing.brand,
      line: editing.line,
      category: editing.category,
      price: Number(editing.price),
      compareAtPrice: editing.compareAtPrice ? Number(editing.compareAtPrice) : null,
      size: editing.size,
      description: editing.description,
      highlights: splitList(editing.highlights),
      concern: splitList(editing.concern),
      hairType: splitList(editing.hairType),
      image: editing.image,
      stock: Number(editing.stock),
      weightGrams: Number(editing.weightGrams),
      featured: editing.featured,
      active: editing.active,
    };
    const isEdit = Boolean(editing.id);
    const res = await fetch(
      isEdit ? `/api/admin/products/${editing.id}` : "/api/admin/products",
      {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    setSaving(false);
    if (!res.ok) { setError(data.error || "Error al guardar"); return; }
    setEditing(null);
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("¿Desactivar este producto? No aparecerá en la tienda.")) return;
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div>
      <div className="mb-5 flex justify-end">
        <button onClick={openNew} className="btn-gold">
          <Plus className="h-4 w-4" /> Nuevo producto
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase tracking-widest text-cream/45">
              <th className="p-4">Producto</th><th className="p-4">Marca</th>
              <th className="p-4">Precio</th><th className="p-4">Stock</th>
              <th className="p-4">Estado</th><th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-white/5">
                <td className="p-4 text-cream">{p.name}</td>
                <td className="p-4 text-cream/60">{p.brand}</td>
                <td className="p-4 text-cream/70">{formatCOP(p.price)}</td>
                <td className="p-4">
                  <span className={p.stock === 0 ? "text-red-400" : p.stock <= 5 ? "text-gold" : "text-cream/70"}>
                    {p.stock}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`text-xs uppercase tracking-widest ${p.active ? "text-green-400/80" : "text-cream/40"}`}>
                    {p.active ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-3">
                    <button onClick={() => openEdit(p)} className="text-cream/50 hover:text-gold" aria-label="Editar">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => remove(p.id)} className="text-cream/50 hover:text-red-400" aria-label="Desactivar">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal de edición */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/80 p-4 py-10">
          <div className="card w-full max-w-2xl p-6">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-display text-2xl text-cream">
                {editing.id ? "Editar producto" : "Nuevo producto"}
              </h3>
              <button onClick={() => setEditing(null)} aria-label="Cerrar">
                <X className="h-5 w-5 text-cream/60" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre"><input className="field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
              <Field label="Slug (URL)"><input className="field" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} /></Field>
              <Field label="Marca"><input className="field" value={editing.brand} onChange={(e) => setEditing({ ...editing, brand: e.target.value })} /></Field>
              <Field label="Línea"><input className="field" value={editing.line} onChange={(e) => setEditing({ ...editing, line: e.target.value })} /></Field>
              <Field label="Categoría"><input className="field" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} /></Field>
              <Field label="Tamaño"><input className="field" value={editing.size} onChange={(e) => setEditing({ ...editing, size: e.target.value })} /></Field>
              <Field label="Precio (COP)"><input className="field" type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} /></Field>
              <Field label="Precio tachado (opcional)"><input className="field" type="number" value={editing.compareAtPrice} onChange={(e) => setEditing({ ...editing, compareAtPrice: e.target.value })} /></Field>
              <Field label="Stock"><input className="field" type="number" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} /></Field>
              <Field label="Peso (gramos)"><input className="field" type="number" value={editing.weightGrams} onChange={(e) => setEditing({ ...editing, weightGrams: Number(e.target.value) })} /></Field>
              <Field label="Imagen (ruta)"><input className="field" value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} /></Field>
              <Field label="Descripción" full><textarea className="field min-h-[80px]" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
              <Field label="Beneficios (separados por coma)" full><input className="field" value={editing.highlights} onChange={(e) => setEditing({ ...editing, highlights: e.target.value })} /></Field>
              <Field label="Necesidades (coma)"><input className="field" value={editing.concern} onChange={(e) => setEditing({ ...editing, concern: e.target.value })} /></Field>
              <Field label="Tipo de cabello (coma)"><input className="field" value={editing.hairType} onChange={(e) => setEditing({ ...editing, hairType: e.target.value })} /></Field>
            </div>
            <div className="mt-4 flex gap-6">
              <label className="flex items-center gap-2 text-sm text-cream/70">
                <input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} /> Destacado
              </label>
              <label className="flex items-center gap-2 text-sm text-cream/70">
                <input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Activo
              </label>
            </div>
            {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
            <div className="mt-6 flex gap-3">
              <button onClick={save} disabled={saving} className="btn-gold flex-1">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Guardar"}
              </button>
              <button onClick={() => setEditing(null)} className="btn-ghost">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1 block text-xs uppercase tracking-widest text-cream/45">{label}</span>
      {children}
    </label>
  );
}

function splitList(s: string): string[] {
  return s.split(",").map((x) => x.trim()).filter(Boolean);
}
