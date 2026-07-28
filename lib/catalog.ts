import { prisma } from "@/lib/prisma";
import type { Product } from "@prisma/client";

export async function getAllProducts(): Promise<Product[]> {
  return prisma.product.findMany({
    where: { active: true },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return prisma.product.findUnique({ where: { slug } });
}

export async function getFeatured(limit = 6): Promise<Product[]> {
  return prisma.product.findMany({
    where: { active: true, featured: true },
    take: limit,
    orderBy: { createdAt: "desc" },
  });
}

export async function getRelated(product: Product, limit = 4): Promise<Product[]> {
  return prisma.product.findMany({
    where: {
      active: true,
      id: { not: product.id },
      OR: [{ brand: product.brand }, { category: product.category }],
    },
    take: limit,
  });
}

export async function getBrands(): Promise<string[]> {
  const rows = await prisma.product.findMany({
    where: { active: true },
    select: { brand: true },
    distinct: ["brand"],
  });
  return rows.map((r) => r.brand);
}
