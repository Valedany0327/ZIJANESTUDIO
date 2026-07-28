import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyWompiEvent, mapWompiStatus } from "@/lib/payments/wompi";
import { markOrderPaid, setOrderStatus } from "@/lib/orders";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "bad request" }, { status: 400 });

  if (!verifyWompiEvent(body)) {
    return NextResponse.json({ error: "firma inválida" }, { status: 401 });
  }

  const tx = body?.data?.transaction as { reference?: string; status?: string; id?: string } | undefined;
  if (!tx?.reference || !tx.status) return NextResponse.json({ received: true });

  const mapped = mapWompiStatus(tx.status);
  if (mapped === "PAID") {
    await markOrderPaid(tx.reference, tx.id);
  } else if (mapped === "CANCELLED") {
    await setOrderStatus(tx.reference, "CANCELLED");
  }
  return NextResponse.json({ received: true });
}
