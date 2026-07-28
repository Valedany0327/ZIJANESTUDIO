import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PRODUCTS } from "../lib/products";

const prisma = new PrismaClient();

async function main() {
  // Productos
  for (const p of PRODUCTS) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        brand: p.brand,
        line: p.line,
        category: p.category,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        size: p.size,
        description: p.description,
        highlights: p.highlights,
        concern: p.concern,
        hairType: p.hairType,
        image: p.image,
        stock: p.stock,
        featured: p.featured ?? false,
        active: true,
      },
      create: {
        slug: p.slug,
        name: p.name,
        brand: p.brand,
        line: p.line,
        category: p.category,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        size: p.size,
        description: p.description,
        highlights: p.highlights,
        concern: p.concern,
        hairType: p.hairType,
        image: p.image,
        stock: p.stock,
        weightGrams: 300,
        featured: p.featured ?? false,
        active: true,
      },
    });
  }
  console.info(`Sembrados ${PRODUCTS.length} productos.`);

  // Admin inicial
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@zijanestudio.com";
  const adminPass = process.env.SEED_ADMIN_PASSWORD || "Admin1234!";
  await prisma.user.upsert({
    where: { email: adminEmail.toLowerCase() },
    update: { role: "ADMIN" },
    create: {
      email: adminEmail.toLowerCase(),
      name: "Administrador",
      role: "ADMIN",
      passwordHash: await bcrypt.hash(adminPass, 12),
      emailVerified: new Date(),
    },
  });
  console.info(`Admin: ${adminEmail} / ${adminPass} (cámbialo tras el primer ingreso).`);

  // Cupones de ejemplo
  await prisma.coupon.upsert({
    where: { code: "BIENVENIDA10" },
    update: {},
    create: { code: "BIENVENIDA10", type: "PERCENT", value: 10, minSubtotal: 120000, active: true },
  });
  await prisma.coupon.upsert({
    where: { code: "ENVIOZIJANE" },
    update: {},
    create: { code: "ENVIOZIJANE", type: "FIXED", value: 15000, active: true, maxUses: 100 },
  });
  console.info("Cupones de ejemplo listos.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
