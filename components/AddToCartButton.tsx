"use client";

import { ShoppingBag, Check } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/store";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function AddToCartButton({
  product,
  quantity = 1,
  full = false,
  label = "Agregar al carrito",
}: {
  product: Product;
  quantity?: number;
  full?: boolean;
  label?: string;
}) {
  const add = useCart((s) => s.add);
  const [done, setDone] = useState(false);
  const soldOut = product.stock <= 0;

  return (
    <button
      type="button"
      disabled={soldOut}
      onClick={(e) => {
        e.preventDefault();
        add(product, quantity);
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      className={cn("btn-gold", full && "w-full")}
    >
      {soldOut ? (
        "Agotado"
      ) : done ? (
        <>
          <Check className="h-4 w-4" /> Añadido
        </>
      ) : (
        <>
          <ShoppingBag className="h-4 w-4" /> {label}
        </>
      )}
    </button>
  );
}
