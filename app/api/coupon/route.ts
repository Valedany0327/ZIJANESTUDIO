import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { couponInputSchema } from "@/lib/validation";
import { evaluateCoupon } from "@/lib/coupons";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const rl = rateLimit(`coupon:${clientIp(req)}`, 20, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "Demasiados intentos." }, { status: 429 });

  const json = await req.json().catch(() => null);
  const parsed = couponInputSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ valid: false, reason: "Datos inválidos" }, { status: 400 });

  const coupon = await prisma.coupon.findUnique({
    where: { code: parsed.data.code.toUpperCase() },
  });
  const result = evaluateCoupon(coupon, parsed.data.subtotal);
  return NextResponse.json(result);
}
