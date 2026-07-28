"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/store";
import { formatCOP } from "@/lib/utils";
import ProductMedia from "@/components/ProductMedia";

export default function CartPage() {
  const { items, setQuantity, remove } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const subtotal = items.reduce((n, i) => n + i.product.price * i.quantity, 0);

  return (
    <div className="container-page py-14">
      <h1 className="mb-10 font-display text-4xl text-cream sm:text-5xl">Tu carrito</h1>

      {!mounted ? null : items.length === 0 ? (
        <div className="card px-6 py-20 text-center">
          <p className="text-cream/60">Tu carrito está vacío.</p>
          <Link href="/catalogo" className="btn-gold mt-6">
            Ver catálogo
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          <div>
            {items.map((i) => (
              <div key={i.product.id} className="flex gap-5 border-b border-white/8 py-6">
                <Link href={`/producto/${i.product.slug}`} className="w-24 shrink-0">
                  <ProductMedia product={i.product} className="aspect-square" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <div>
                      <Link
                        href={`/producto/${i.product.slug}`}
                        className="font-display text-lg text-cream hover:text-gold"
                      >
                        {i.product.name}
                      </Link>
                      <p className="text-[0.65rem] uppercase tracking-widest text-cream/40">
                        {i.product.brand} · {i.product.size}
                      </p>
                    </div>
                    <button
                      onClick={() => remove(i.product.id)}
                      className="text-cream/40 hover:text-gold"
                      aria-label="Eliminar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <div className="flex items-center border border-white/12">
                      <button
                        className="grid h-9 w-9 place-items-center text-cream/70 hover:text-gold"
                        onClick={() => setQuantity(i.product.id, i.quantity - 1)}
                        aria-label="Reducir"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm">{i.quantity}</span>
                      <button
                        className="grid h-9 w-9 place-items-center text-cream/70 hover:text-gold disabled:opacity-30"
                        disabled={i.quantity >= i.product.stock}
                        onClick={() => setQuantity(i.product.id, i.quantity + 1)}
                        aria-label="Aumentar"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-gold">
                      {formatCOP(i.product.price * i.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="card h-fit p-6">
            <h2 className="font-display text-2xl text-cream">Resumen</h2>
            <div className="mt-6 flex justify-between text-sm text-cream/60">
              <span>Subtotal</span>
              <span>{formatCOP(subtotal)}</span>
            </div>
            <div className="mt-2 flex justify-between text-sm text-cream/60">
              <span>Envío</span>
              <span>Se calcula en checkout</span>
            </div>
            <div className="mt-5 flex justify-between border-t border-white/10 pt-5">
              <span className="uppercase tracking-widest text-cream/70">Total</span>
              <span className="font-display text-2xl text-gold">{formatCOP(subtotal)}</span>
            </div>
            <Link href="/checkout" className="btn-gold mt-6 w-full">
              Ir a pagar
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
