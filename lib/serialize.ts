import type { Product as PrismaProduct } from "@prisma/client";
import type { Product } from "@/lib/types";

export function serializeProduct(p: PrismaProduct): Product {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    line: p.line,
    category: p.category,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    size: p.size,
    concern: p.concern,
    hairType: p.hairType,
    description: p.description,
    highlights: p.highlights,
    image: p.image,
    stock: p.stock,
    featured: p.featured,
  };
}
