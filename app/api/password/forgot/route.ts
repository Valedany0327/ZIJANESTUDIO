import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { forgotSchema } from "@/lib/validation";
import { sendPasswordResetEmail } from "@/lib/email";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const rl = rateLimit(`forgot:${clientIp(req)}`, 5, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: true });

  const json = await req.json().catch(() => null);
  const parsed = forgotSchema.safeParse(json);
  // Respuesta genérica siempre (no revelar si el correo existe)
  if (!parsed.success) return NextResponse.json({ ok: true });

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (user) {
    const raw = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(raw).digest("hex");
    await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
    });
    sendPasswordResetEmail(user.email, raw).catch(() => {});
  }
  return NextResponse.json({ ok: true });
}
