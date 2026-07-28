"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { useCart } from "@/lib/store";
import { formatCOP } from "@/lib/utils";
import ProductMedia from "./ProductMedia";

export default function CartDrawer() {
  const { items, isOpen, close, setQuantity, remove } = useCart();
  const subtotal = items.reduce((n, i) => n + i.product.price * i.quantity, 0);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <div
      className={`fixed inset-0 z-50 transition ${
        isOpen ? "pointer-events-auto" : "pointer-events-none"
      }`}
      aria-hidden={!isOpen}
    >
      <div
        onClick={close}
        className={`absolute inset-0 bg-ink/70 backdrop-blur-sm transition-opacity ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-charcoal transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Carrito de compras"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <h2 className="flex items-center gap-2 font-display text-xl text-cream">
            <ShoppingBag className="h-5 w-5 text-gold" /> Tu carrito
          </h2>
          <button onClick={close} aria-label="Cerrar carrito">
            <X className="h-5 w-5 text-cream/70 hover:text-gold" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-cream/60">Tu carrito está vacío.</p>
            <Link href="/catalogo" onClick={close} className="btn-outline">
              Ver catálogo
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.map((i) => (
                <div key={i.product.id} className="flex gap-4 border-b border-white/8 py-4">
                  <div className="w-20 shrink-0">
                    <ProductMedia product={i.product} className="aspect-square" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <p className="text-sm font-medium text-cream">{i.product.name}</p>
                      <button
                        onClick={() => remove(i.product.id)}
                        aria-label="Eliminar"
                        className="text-cream/40 hover:text-gold"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-[0.65rem] uppercase tracking-widest text-cream/40">
                      {i.product.brand}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-white/12">
                        <button
                          className="grid h-8 w-8 place-items-center text-cream/70 hover:text-gold"
                          onClick={() => setQuantity(i.product.id, i.quantity - 1)}
                          aria-label="Reducir cantidad"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm">{i.quantity}</span>
                        <button
                          className="grid h-8 w-8 place-items-center text-cream/70 hover:text-gold disabled:opacity-30"
                          disabled={i.quantity >= i.product.stock}
                          onClick={() => setQuantity(i.product.id, i.quantity + 1)}
                          aria-label="Aumentar cantidad"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm text-gold">
                        {formatCOP(i.product.price * i.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 px-6 py-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm uppercase tracking-widest text-cream/60">Subtotal</span>
                <span className="font-display text-xl text-gold">{formatCOP(subtotal)}</span>
              </div>
              <p className="mb-4 text-[0.7rem] text-cream/40">
                Envío calculado al finalizar la compra.
              </p>
              <Link href="/checkout" onClick={close} className="btn-gold w-full">
                Finalizar compra
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
