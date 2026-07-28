import { prisma } from "@/lib/prisma";
import ProductManager from "@/components/admin/ProductManager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
  const plain = products.map((p) => ({
    id: p.id, slug: p.slug, name: p.name, brand: p.brand, line: p.line, category: p.category,
    price: p.price, compareAtPrice: p.compareAtPrice, size: p.size, description: p.description,
    highlights: p.highlights, concern: p.concern, hairType: p.hairType, image: p.image,
    stock: p.stock, weightGrams: p.weightGrams, featured: p.featured, active: p.active,
  }));
  return (
    <div>
      <h2 className="mb-2 font-display text-2xl text-cream">Productos e inventario</h2>
      <p className="mb-6 text-sm text-cream/50">{products.length} productos en catálogo.</p>
      <ProductManager products={plain} />
    </div>
  );
}
