import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { couponAdminSchema } from "@/lib/validation";
import { getCurrentUser } from "@/lib/session";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  const json = await req.json().catch(() => null);
  const parsed = couponAdminSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  try {
    await prisma.coupon.create({
      data: {
        code: parsed.data.code.toUpperCase(),
        type: parsed.data.type,
        value: parsed.data.value,
        minSubtotal: parsed.data.minSubtotal ?? null,
        maxUses: parsed.data.maxUses ?? null,
        expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
        active: parsed.data.active,
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "El código ya existe." }, { status: 409 });
  }
}
