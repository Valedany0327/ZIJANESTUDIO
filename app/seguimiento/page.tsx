"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Loader2, Package, CheckCircle2 } from "lucide-react";
import { formatCOP } from "@/lib/utils";
import type { OrderView } from "@/lib/types";

const FLOW: { key: OrderView["status"]; label: string }[] = [
  { key: "PENDING_PAYMENT", label: "Pendiente de pago" },
  { key: "PAID", label: "Pago confirmado" },
  { key: "PREPARING", label: "En preparación" },
  { key: "SHIPPED", label: "Enviado" },
  { key: "DELIVERED", label: "Entregado" },
];

function Tracking() {
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<OrderView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function lookup(id: string) {
    if (!id.trim()) return;
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const res = await fetch(`/api/order/${encodeURIComponent(id.trim())}`);
      const data = await res.json();
      if (!res.ok) setError(data.error || "No encontramos ese pedido.");
      else setOrder(data);
    } catch {
      setError("Error de conexión.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = params.get("order");
    if (id) {
      setQuery(id);
      lookup(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cancelled = order?.status === "CANCELLED";
  const activeIdx = order ? FLOW.findIndex((f) => f.key === order.status) : -1;

  return (
    <div className="container-page py-14">
      <header className="mb-10">
        <p className="eyebrow">Seguimiento</p>
        <h1 className="mt-2 font-display text-4xl text-cream sm:text-5xl">Rastrea tu pedido</h1>
      </header>

      <div className="flex max-w-lg gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && lookup(query)}
            placeholder="Número de pedido (ej. ZJ-XXXX-XXX)"
            className="field pl-11"
          />
        </div>
        <button onClick={() => lookup(query)} className="btn-gold shrink-0">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Buscar"}
        </button>
      </div>

      {error && <p className="mt-6 text-sm text-red-400">{error}</p>}

      {order && (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="card p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-cream/40">Pedido</p>
                <p className="font-display text-2xl text-gold">{order.id}</p>
              </div>
              <Package className="h-8 w-8 text-gold/70" />
            </div>

            {cancelled ? (
              <p className="mt-8 rounded border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-300">
                Este pedido fue cancelado.
              </p>
            ) : (
              <ol className="mt-8 space-y-5">
                {FLOW.map((step, idx) => {
                  const done = idx <= activeIdx;
                  const current = idx === activeIdx;
                  return (
                    <li key={step.key} className="flex items-center gap-4">
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${
                          done ? "border-gold bg-gold text-ink" : "border-white/20 text-cream/40"
                        }`}
                      >
                        {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                      </span>
                      <span className={current ? "font-medium text-cream" : done ? "text-cream/70" : "text-cream/40"}>
                        {step.label}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <aside className="card h-fit p-6">
            <h2 className="font-display text-xl text-cream">Resumen</h2>
            <div className="mt-4 space-y-2 text-sm">
              {order.items.map((i, idx) => (
                <div key={idx} className="flex justify-between text-cream/70">
                  <span>{i.quantity}× {i.name}</span>
                  <span>{formatCOP(i.price * i.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-1 border-t border-white/10 pt-4 text-sm text-cream/70">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatCOP(order.subtotal)}</span></div>
              {order.discount > 0 && (
                <div className="flex justify-between text-gold"><span>Descuento</span><span>- {formatCOP(order.discount)}</span></div>
              )}
              <div className="flex justify-between"><span>Envío</span><span>{order.shippingCost === 0 ? "Gratis" : formatCOP(order.shippingCost)}</span></div>
            </div>
            <div className="mt-3 flex justify-between border-t border-white/10 pt-3">
              <span className="uppercase tracking-widest text-cream/70">Total</span>
              <span className="font-display text-xl text-gold">{formatCOP(order.total)}</span>
            </div>
            <p className="mt-4 text-xs text-cream/45">
              Envío a {order.city}, {order.department}
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-cream/50">Cargando…</div>}>
      <Tracking />
    </Suspense>
  );
}
