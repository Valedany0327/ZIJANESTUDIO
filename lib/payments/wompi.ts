import crypto from "crypto";

const WOMPI_ENV = process.env.WOMPI_ENV === "production" ? "production" : "sandbox";
const CHECKOUT_BASE = "https://checkout.wompi.co/p/";

export function wompiConfigured(): boolean {
  return Boolean(process.env.WOMPI_PUBLIC_KEY && process.env.WOMPI_INTEGRITY_SECRET);
}

/**
 * Genera el enlace de pago (Web Checkout) de Wompi con firma de integridad.
 * Wompi acepta PSE, tarjetas de crédito/débito, Nequi y más desde su checkout.
 * amountCOP: monto en pesos (se convierte a centavos).
 */
export function buildWompiCheckoutUrl(params: {
  reference: string;
  amountCOP: number;
  redirectUrl: string;
  customerEmail?: string;
  customerName?: string;
  phone?: string;
}): string {
  const publicKey = process.env.WOMPI_PUBLIC_KEY!;
  const integrity = process.env.WOMPI_INTEGRITY_SECRET!;
  const amountInCents = Math.round(params.amountCOP * 100);
  const currency = "COP";

  const signature = crypto
    .createHash("sha256")
    .update(`${params.reference}${amountInCents}${currency}${integrity}`)
    .digest("hex");

  const q = new URLSearchParams({
    "public-key": publicKey,
    currency,
    "amount-in-cents": String(amountInCents),
    reference: params.reference,
    "signature:integrity": signature,
    "redirect-url": params.redirectUrl,
  });
  if (params.customerEmail) q.set("customer-data:email", params.customerEmail);
  if (params.customerName) q.set("customer-data:full-name", params.customerName);
  if (params.phone) q.set("customer-data:phone-number", params.phone);

  return `${CHECKOUT_BASE}?${q.toString()}`;
}

/**
 * Verifica la firma del evento de webhook de Wompi.
 * checksum = SHA256( concat(valores de properties) + timestamp + eventsSecret )
 */
export function verifyWompiEvent(body: {
  signature?: { properties?: string[]; checksum?: string };
  timestamp?: number;
  data?: Record<string, unknown>;
}): boolean {
  const secret = process.env.WOMPI_EVENTS_SECRET;
  if (!secret || !body?.signature?.checksum || !body.signature.properties) return false;

  const parts = body.signature.properties.map((path) => {
    const value = path.split(".").reduce<unknown>((acc, key) => {
      if (acc && typeof acc === "object") return (acc as Record<string, unknown>)[key];
      return undefined;
    }, body.data);
    return String(value ?? "");
  });

  const computed = crypto
    .createHash("sha256")
    .update(parts.join("") + String(body.timestamp ?? "") + secret)
    .digest("hex")
    .toUpperCase();

  return computed === body.signature.checksum.toUpperCase();
}

export function mapWompiStatus(status: string): "PAID" | "PENDING_PAYMENT" | "CANCELLED" {
  switch (status) {
    case "APPROVED":
      return "PAID";
    case "DECLINED":
    case "ERROR":
    case "VOIDED":
      return "CANCELLED";
    default:
      return "PENDING_PAYMENT";
  }
}

export { WOMPI_ENV };
