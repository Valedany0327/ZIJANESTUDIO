"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Loader2, Tag } from "lucide-react";
import { useCart } from "@/lib/store";
import { formatCOP } from "@/lib/utils";

const DEPARTMENTS = [
  "Amazonas", "Antioquia", "Arauca", "Atlántico", "Bogotá D.C.", "Bolívar", "Boyacá",
  "Caldas", "Caquetá", "Casanare", "Cauca", "Cesar", "Chocó", "Córdoba", "Cundinamarca",
  "Guainía", "Guaviare", "Huila", "La Guajira", "Magdalena", "Meta", "Nariño",
  "Norte de Santander", "Putumayo", "Quindío", "Risaralda", "San Andrés y Providencia",
  "Santander", "Sucre", "Tolima", "Valle del Cauca", "Vaupés", "Vichada",
];

const METHODS = [
  { id: "pse", label: "PSE", note: "Débito desde tu banco", provider: "WOMPI" },
  { id: "tarjeta", label: "Tarjeta crédito / débito", note: "Visa · Mastercard", provider: "WOMPI" },
  { id: "nequi", label: "Nequi", note: "Pago desde la app", provider: "WOMPI" },
  { id: "wompi", label: "Wompi", note: "Todos los medios (incl. Daviplata)", provider: "WOMPI" },
  { id: "mercadopago", label: "Mercado Pago", note: "Todos los medios", provider: "MERCADOPAGO" },
  { id: "whatsapp", label: "Coordinar por WhatsApp", note: "Pago asistido", provider: "WHATSAPP" },
] as const;

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [method, setMethod] = useState<string>("pse");
  const [loading, setLoading] = useState(false);
  const [placedId, setPlacedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "", phone: "", email: "", department: "", city: "", address: "",
  });

  // Cupón y envío
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [shipping, setShipping] = useState<{ cost: number; etaDays: string; zone: string } | null>(null);

  useEffect(() => setMounted(true), []);

  const sub = subtotal();
  const cartPayload = useMemo(
    () => items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
    [items]
  );

  // Cotiza envío cuando cambia el departamento
  useEffect(() => {
    if (!form.department || cartPayload.length === 0) {
      setShipping(null);
      return;
    }
    let active = true;
    fetch("/api/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ department: form.department, items: cartPayload }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (active && typeof d.cost === "number") setShipping(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [form.department, cartPayload]);

  async function applyCoupon() {
    if (!couponInput.trim()) return;
    setCouponMsg(null);
    const res = await fetch("/api/coupon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput.trim(), subtotal: sub }),
    });
    const data = await res.json();
    if (data.valid) {
      setCoupon({ code: data.code, discount: data.discount });
      setCouponMsg(`Cupón aplicado: -${formatCOP(data.discount)}`);
    } else {
      setCoupon(null);
      setCouponMsg(data.reason || "Cupón inválido");
    }
  }

  const provider = METHODS.find((m) => m.id === method)?.provider ?? "WOMPI";
  const discount = coupon?.discount ?? 0;
  const shipCost = shipping?.cost ?? 0;
  const total = Math.max(0, sub - discount) + shipCost;
  const valid =
    form.name && form.phone && form.email && form.department && form.city && form.address;

  async function placeOrder() {
    if (!valid || items.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartPayload,
          customerName: form.name,
          email: form.email,
          phone: form.phone,
          department: form.department,
          city: form.city,
          address: form.address,
          couponCode: coupon?.code || "",
          paymentProvider: provider,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo procesar el pedido.");
        setLoading(false);
        return;
      }
      if (data.redirectUrl) {
        clear();
        window.location.href = data.redirectUrl;
        return;
      }
      if (data.whatsappUrl) {
        clear();
        setPlacedId(data.orderId);
        window.open(data.whatsappUrl, "_blank");
        setLoading(false);
        return;
      }
      clear();
      setPlacedId(data.orderId);
    } catch {
      setError("Error de conexión. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  if (placedId) {
    return (
      <div className="container-page py-20">
        <div className="card mx-auto max-w-lg px-8 py-12 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-gold" />
          <h1 className="mt-6 font-display text-3xl text-cream">¡Pedido registrado!</h1>
          <p className="mt-2 text-sm uppercase tracking-widest text-gold">{placedId}</p>
          <p className="mt-4 text-cream/60">
            Te enviamos la confirmación por correo. Guarda tu número de pedido para hacer
            seguimiento del estado del envío.
          </p>
          <Link href={`/seguimiento?order=${placedId}`} className="btn-gold mt-8 w-full">
            Seguir mi pedido
          </Link>
          <Link href="/catalogo" className="btn-ghost mt-3 w-full">
            Seguir comprando
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-14">
      <h1 className="mb-10 font-display text-4xl text-cream sm:text-5xl">Finalizar compra</h1>

      {!mounted ? null : items.length === 0 ? (
        <div className="card px-6 py-20 text-center">
          <p className="text-cream/60">No hay productos en el carrito.</p>
          <Link href="/catalogo" className="btn-gold mt-6">
            Ver catálogo
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-10">
            <section>
              <h2 className="eyebrow mb-4">1 · Datos de envío</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <input className="field sm:col-span-2" placeholder="Nombre completo"
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <input className="field" placeholder="Celular / WhatsApp"
                  value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <input className="field" placeholder="Correo electrónico" type="email"
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <select className="field" value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}>
                  <option value="">Departamento…</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <input className="field" placeholder="Ciudad"
                  value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                <input className="field sm:col-span-2" placeholder="Dirección de entrega"
                  value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              {shipping && (
                <p className="mt-3 text-xs text-cream/50">
                  Envío a {shipping.zone}: {shipping.cost === 0 ? "Gratis" : formatCOP(shipping.cost)} · {shipping.etaDays}
                </p>
              )}
            </section>

            <section>
              <h2 className="eyebrow mb-4">2 · Método de pago</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {METHODS.map((m) => (
                  <button key={m.id} onClick={() => setMethod(m.id)}
                    className={`flex items-center justify-between border px-4 py-4 text-left transition ${
                      method === m.id ? "border-gold bg-gold/5" : "border-white/12 hover:border-gold/50"
                    }`}>
                    <div>
                      <p className="text-sm font-medium text-cream">{m.label}</p>
                      <p className="text-[0.7rem] text-cream/45">{m.note}</p>
                    </div>
                    <span className={`h-4 w-4 rounded-full border ${
                      method === m.id ? "border-gold bg-gold" : "border-white/30"
                    }`} />
                  </button>
                ))}
              </div>
              <p className="mt-4 text-[0.72rem] text-cream/40">
                Pago seguro procesado por la pasarela. Tus datos financieros nunca pasan por zijanestudio.
              </p>
            </section>
          </div>

          <aside className="card h-fit p-6">
            <h2 className="font-display text-2xl text-cream">Tu pedido</h2>
            <div className="mt-5 space-y-3">
              {items.map((i) => (
                <div key={i.product.id} className="flex justify-between gap-3 text-sm">
                  <span className="text-cream/70">{i.quantity}× {i.product.name}</span>
                  <span className="text-cream/90">{formatCOP(i.product.price * i.quantity)}</span>
                </div>
              ))}
            </div>

            {/* Cupón */}
            <div className="mt-5 border-t border-white/10 pt-5">
              <div className="flex gap-2">
                <input className="field flex-1" placeholder="Cupón de descuento"
                  value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} />
                <button onClick={applyCoupon} className="btn-outline shrink-0" aria-label="Aplicar cupón">
                  <Tag className="h-4 w-4" />
                </button>
              </div>
              {couponMsg && (
                <p className={`mt-2 text-xs ${coupon ? "text-gold" : "text-red-400"}`}>{couponMsg}</p>
              )}
            </div>

            <div className="mt-5 space-y-2 border-t border-white/10 pt-5 text-sm">
              <div className="flex justify-between text-cream/70">
                <span>Subtotal</span><span>{formatCOP(sub)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-gold">
                  <span>Descuento</span><span>- {formatCOP(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-cream/70">
                <span>Envío</span>
                <span>{!form.department ? "—" : shipCost === 0 ? "Gratis" : formatCOP(shipCost)}</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between border-t border-white/10 pt-4">
              <span className="uppercase tracking-widest text-cream/70">Total</span>
              <span className="font-display text-2xl text-gold">{formatCOP(total)}</span>
            </div>

            {error && <p className="mt-4 text-center text-sm text-red-400">{error}</p>}

            <button disabled={!valid || loading} onClick={placeOrder} className="btn-gold mt-6 w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirmar y pagar"}
            </button>
            {!valid && (
              <p className="mt-3 text-center text-[0.7rem] text-cream/40">
                Completa tus datos de envío para continuar.
              </p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
