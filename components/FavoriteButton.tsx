"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { useFavorites } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function FavoriteButton({
  productId,
  className,
}: {
  productId: string;
  className?: string;
}) {
  const toggle = useFavorites((s) => s.toggle);
  const ids = useFavorites((s) => s.ids);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const active = mounted && ids.includes(productId);

  return (
    <button
      type="button"
      aria-label={active ? "Quitar de favoritos" : "Agregar a favoritos"}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        toggle(productId);
        // Sincroniza con la cuenta si hay sesión (se ignora si es invitado).
        fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        }).catch(() => {});
      }}
      className={cn(
        "grid h-10 w-10 place-items-center border border-white/12 bg-ink/70 backdrop-blur transition hover:border-gold/60",
        className
      )}
    >
      <Heart
        className={cn("h-4 w-4 transition", active ? "fill-gold text-gold" : "text-cream/70")}
      />
    </button>
  );
}
