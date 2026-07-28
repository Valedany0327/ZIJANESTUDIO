import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validation";
import { getCurrentUser } from "@/lib/session";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión para reseñar." }, { status: 401 });

  const rl = rateLimit(`review:${user.id}`, 5, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "Demasiadas reseñas seguidas." }, { status: 429 });

  const json = await req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Datos inválidos" }, { status: 400 });
  }
  const { productId, rating, title, body, photos } = parsed.data;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });

  // Reseña verificada si el usuario compró y el pedido está pagado o más
  const purchased = await prisma.orderItem.findFirst({
    where: {
      productId,
      order: { userId: user.id, status: { in: ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] } },
    },
  });

  const review = await prisma.review.create({
    data: {
      productId,
      userId: user.id,
      rating,
      title: title || null,
      body,
      status: purchased ? "APPROVED" : "PENDING",
      photos: photos && photos.length ? { create: photos.map((url) => ({ url })) } : undefined,
    },
  });
  return NextResponse.json({ ok: true, status: review.status });
}
