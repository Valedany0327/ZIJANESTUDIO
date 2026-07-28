"use client";

import Link from "next/link";
import { Minus, Plus, Check } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { useCart } from "@/lib/store";
import { formatCOP, whatsappLink } from "@/lib/utils";
import ProductMedia from "./ProductMedia";
import FavoriteButton from "./FavoriteButton";

export default function ProductDetail({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const soldOut = product.stock <= 0;

  const waMessage = whatsappLink(
    `¡Hola zijane studio! Quiero pedir: ${product.name} (${product.brand}) · ${formatCOP(
      product.price
    )}. ¿Está disponible?`
  );

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="relative">
        <ProductMedia product={product} className="aspect-[4/5]" />
        <FavoriteButton productId={product.id} className="absolute left-4 top-4" />
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-3 text-[0.65rem] uppercase tracking-widest text-cream/45">
          <span className="text-gold">{product.brand}</span>
          <span>·</span>
          <span>{product.line}</span>
        </div>
        <h1 className="mt-3 font-display text-4xl leading-tight text-cream">{product.name}</h1>

        <div className="mt-5 flex items-baseline gap-3">
          <span className="font-display text-3xl text-gold">{formatCOP(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-cream/35 line-through">
              {formatCOP(product.compareAtPrice)}
            </span>
          )}
          <span className="text-xs text-cream/45">· {product.size}</span>
        </div>

        <p className="mt-6 leading-relaxed text-cream/65">{product.description}</p>

        <ul className="mt-6 space-y-2">
          {product.highlights.map((h) => (
            <li key={h} className="flex items-center gap-2 text-sm text-cream/70">
              <Check className="h-4 w-4 text-gold" /> {h}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-2">
          {product.concern.map((c) => (
            <span
              key={c}
              className="border border-white/12 px-3 py-1 text-[0.65rem] uppercase tracking-widest text-cream/55"
            >
              {c}
            </span>
          ))}
        </div>

        <p className="mt-6 text-xs uppercase tracking-widest text-cream/40">
          {soldOut ? "Agotado temporalmente" : `${product.stock} unidades disponibles`}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <div className="flex items-center border border-white/12">
            <button
              className="grid h-12 w-12 place-items-center text-cream/70 hover:text-gold"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Reducir"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center">{qty}</span>
            <button
              className="grid h-12 w-12 place-items-center text-cream/70 hover:text-gold disabled:opacity-30"
              disabled={qty >= product.stock}
              onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
              aria-label="Aumentar"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            disabled={soldOut}
            onClick={() => {
              add(product, qty);
              setDone(true);
              setTimeout(() => setDone(false), 1400);
            }}
            className="btn-gold flex-1"
          >
            {soldOut ? "Agotado" : done ? "Añadido al carrito" : "Agregar al carrito"}
          </button>
        </div>

        <a
          href={waMessage}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost mt-3 w-full"
        >
          Consultar por WhatsApp
        </a>

        <Link href="/catalogo" className="mt-8 text-xs uppercase tracking-widest text-cream/40 hover:text-gold">
          ← Volver al catálogo
        </Link>
      </div>
    </div>
  );
}
