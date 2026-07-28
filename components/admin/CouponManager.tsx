"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Plus, Loader2 } from "lucide-react";
import { formatCOP } from "@/lib/utils";

interface Coupon {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  minSubtotal: number | null;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
}

export default function CouponManager({ coupons }: { coupons: Coupon[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    code: "", type: "PERCENT", value: 10, minSubtotal: "", maxUses: "",
  });

  async function create() {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: form.code,
        type: form.type,
        value: Number(form.value),
        minSubtotal: form.minSubtotal ? Number(form.minSubtotal) : null,
        maxUses: form.maxUses ? Number(form.maxUses) : null,
        active: true,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) { setError(data.error || "Error"); return; }
    setOpen(false);
    setForm({ code: "", type: "PERCENT", value: 10, minSubtotal: "", maxUses: "" });
    router.refresh();
  }

  async function remove(id: string) {
    await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div>
      <div className="mb-5 flex justify-end">
        <button onClick={() => setOpen(!open)} className="btn-gold">
          <Plus className="h-4 w-4" /> Nuevo cupón
        </button>
      </div>

      {open && (
        <div className="card mb-6 p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input className="field" placeholder="CÓDIGO"
              value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            <select className="field" value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="PERCENT">Porcentaje (%)</option>
              <option value="FIXED">Monto fijo (COP)</option>
            </select>
            <input className="field" type="number" placeholder="Valor"
              value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} />
            <input className="field" type="number" placeholder="Compra mínima (opcional)"
              value={form.minSubtotal} onChange={(e) => setForm({ ...form, minSubtotal: e.target.value })} />
            <input className="field" type="number" placeholder="Usos máximos (opcional)"
              value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} />
          </div>
          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
          <button onClick={create} disabled={saving} className="btn-gold mt-4">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Crear cupón"}
          </button>
        </div>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase tracking-widest text-cream/45">
              <th className="p-4">Código</th><th className="p-4">Descuento</th>
              <th className="p-4">Mínimo</th><th className="p-4">Usos</th><th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {coupons.length === 0 ? (
              <tr><td colSpan={5} className="p-6 text-center text-cream/50">No hay cupones.</td></tr>
            ) : (
              coupons.map((c) => (
                <tr key={c.id} className="border-b border-white/5">
                  <td className="p-4 font-medium text-gold">{c.code}</td>
                  <td className="p-4 text-cream/70">
                    {c.type === "PERCENT" ? `${c.value}%` : formatCOP(c.value)}
                  </td>
                  <td className="p-4 text-cream/70">{c.minSubtotal ? formatCOP(c.minSubtotal) : "—"}</td>
                  <td className="p-4 text-cream/70">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => remove(c.id)} className="text-cream/50 hover:text-red-400" aria-label="Eliminar">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
