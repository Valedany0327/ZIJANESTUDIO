"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useFavorites } from "@/lib/store";
import type { Product } from "@/lib/types";
import ProductCard from "@/components/ProductCard";

export default function FavoritesClient({ products }: { products: Product[] }) {
  const ids = useFavorites((s) => s.ids);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const list = products.filter((p) => ids.includes(p.id));

  if (!mounted) return null;

  if (list.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-5 px-6 py-20 text-center">
        <Heart className="h-8 w-8 text-gold/70" />
        <p className="text-cream/60">Aún no has guardado productos.</p>
        <Link href="/catalogo" className="btn-outline">
          Descubrir productos
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
      {list.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
