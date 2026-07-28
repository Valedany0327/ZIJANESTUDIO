import { NextResponse } from "next/server";
import {
  getMercadoPagoPayment,
  mapMercadoPagoStatus,
  verifyMercadoPagoSignature,
} from "@/lib/payments/mercadopago";
import { markOrderPaid, setOrderStatus } from "@/lib/orders";

export async function POST(req: Request) {
  const url = new URL(req.url);
  const body = await req.json().catch(() => ({} as Record<string, unknown>));

  const type = (body as { type?: string }).type || url.searchParams.get("type");
  const dataId =
    ((body as { data?: { id?: string } }).data?.id) || url.searchParams.get("data.id") || "";

  if (type !== "payment" || !dataId) return NextResponse.json({ received: true });

  // Verificación de firma (si hay secreto configurado)
  const xSig = req.headers.get("x-signature");
  const xReq = req.headers.get("x-request-id");
  if (process.env.MERCADOPAGO_WEBHOOK_SECRET && !verifyMercadoPagoSignature(xSig, xReq, String(dataId))) {
    return NextResponse.json({ error: "firma inválida" }, { status: 401 });
  }

  const payment = await getMercadoPagoPayment(String(dataId));
  if (!payment?.external_reference) return NextResponse.json({ received: true });

  const mapped = mapMercadoPagoStatus(payment.status);
  if (mapped === "PAID") {
    await markOrderPaid(payment.external_reference, String(dataId));
  } else if (mapped === "CANCELLED") {
    await setOrderStatus(payment.external_reference, "CANCELLED");
  }
  return NextResponse.json({ received: true });
}
