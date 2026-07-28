import type { Metadata } from "next";
import { getAllProducts } from "@/lib/catalog";
import { serializeProduct } from "@/lib/serialize";
import FavoritesClient from "@/components/FavoritesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Favoritos",
  description: "Los productos que has guardado en zijanestudio.",
};

export default async function FavoritesPage() {
  const products = (await getAllProducts()).map(serializeProduct);
  return (
    <div className="container-page py-14">
      <header className="mb-10">
        <p className="eyebrow">Tu selección</p>
        <h1 className="mt-2 font-display text-4xl text-cream sm:text-5xl">Favoritos</h1>
      </header>
      <FavoritesClient products={products} />
    </div>
  );
}
