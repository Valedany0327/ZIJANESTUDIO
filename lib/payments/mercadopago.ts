import crypto from "crypto";

export function mercadoPagoConfigured(): boolean {
  return Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN);
}

/**
 * Crea una preferencia de pago en Mercado Pago y devuelve el init_point.
 * Requiere MERCADOPAGO_ACCESS_TOKEN (credencial de producción o de prueba).
 */
export async function createMercadoPagoPreference(params: {
  reference: string;
  items: { title: string; quantity: number; unit_price: number }[];
  payerEmail?: string;
  redirectBase: string;
  notificationUrl: string;
}): Promise<{ url: string | null; id?: string }> {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) return { url: null };

  const res = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      external_reference: params.reference,
      items: params.items.map((i) => ({
        title: i.title,
        quantity: i.quantity,
        unit_price: i.unit_price,
        currency_id: "COP",
      })),
      payer: params.payerEmail ? { email: params.payerEmail } : undefined,
      back_urls: {
        success: `${params.redirectBase}/seguimiento?order=${params.reference}`,
        failure: `${params.redirectBase}/checkout?status=failure`,
        pending: `${params.redirectBase}/seguimiento?order=${params.reference}`,
      },
      auto_return: "approved",
      notification_url: params.notificationUrl,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Mercado Pago error ${res.status}: ${text}`);
  }
  const data = (await res.json()) as { id?: string; init_point?: string; sandbox_init_point?: string };
  const url =
    process.env.MERCADOPAGO_ENV === "production"
      ? data.init_point ?? null
      : data.sandbox_init_point ?? data.init_point ?? null;
  return { url, id: data.id };
}

/** Consulta el estado real de un pago en Mercado Pago. */
export async function getMercadoPagoPayment(paymentId: string): Promise<{
  status: string;
  external_reference?: string;
} | null> {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) return null;
  const res = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { status: string; external_reference?: string };
  return data;
}

/** Verifica la firma x-signature de los webhooks de Mercado Pago. */
export function verifyMercadoPagoSignature(
  xSignature: string | null,
  xRequestId: string | null,
  dataId: string
): boolean {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret || !xSignature) return false;
  const parts = Object.fromEntries(
    xSignature.split(",").map((kv) => kv.split("=").map((s) => s.trim()) as [string, string])
  );
  const ts = parts["ts"];
  const v1 = parts["v1"];
  if (!ts || !v1) return false;
  const manifest = `id:${dataId};request-id:${xRequestId ?? ""};ts:${ts};`;
  const computed = crypto.createHmac("sha256", secret).update(manifest).digest("hex");
  return computed === v1;
}

export function mapMercadoPagoStatus(status: string): "PAID" | "PENDING_PAYMENT" | "CANCELLED" {
  switch (status) {
    case "approved":
      return "PAID";
    case "rejected":
    case "cancelled":
    case "refunded":
    case "charged_back":
      return "CANCELLED";
    default:
      return "PENDING_PAYMENT";
  }
}
