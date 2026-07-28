import type { Metadata } from "next";
import { getAllProducts } from "@/lib/catalog";
import { serializeProduct } from "@/lib/serialize";
import Catalog from "@/components/Catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catálogo",
  description:
    "Explora todo el catálogo de productos capilares Kérastase y L'Oréal Professionnel: shampoos, mascarillas, tratamientos, séum y styling.",
};

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: { brand?: string; q?: string };
}) {
  const products = (await getAllProducts()).map(serializeProduct);
  return (
    <div className="container-page py-14">
      <header className="mb-10">
        <p className="eyebrow">Tienda</p>
        <h1 className="mt-2 font-display text-4xl text-cream sm:text-5xl">Catálogo</h1>
      </header>
      <Catalog
        products={products}
        initialBrand={searchParams.brand}
        initialQuery={searchParams.q}
      />
    </div>
  );
}
