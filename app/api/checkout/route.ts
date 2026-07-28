import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/lib/validation";
import { quoteShipping } from "@/lib/shipping";
import { evaluateCoupon } from "@/lib/coupons";
import { generateOrderId, whatsappLink } from "@/lib/utils";
import { formatCOP } from "@/lib/utils";
import { buildWompiCheckoutUrl, wompiConfigured } from "@/lib/payments/wompi";
import { createMercadoPagoPreference, mercadoPagoConfigured } from "@/lib/payments/mercadopago";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { getCurrentUser } from "@/lib/session";
import { rateLimit, clientIp } from "@/lib/rate-limit";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function POST(req: Request) {
  const rl = rateLimit(`checkout:${clientIp(req)}`, 15, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "Demasiados intentos." }, { status: 429 });

  const json = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Datos inválidos" }, { status: 400 });
  }
  const data = parsed.data;
  const user = await getCurrentUser();

  // Cargar productos reales (nunca confiar en precios del cliente)
  const ids = data.items.map((i) => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: ids }, active: true } });

  const lineItems: { product: (typeof products)[number]; quantity: number }[] = [];
  for (const item of data.items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return NextResponse.json({ error: "Un producto ya no está disponible." }, { status: 400 });
    if (product.stock < item.quantity) {
      return NextResponse.json({ error: `Sin stock suficiente de ${product.name}.` }, { status: 409 });
    }
    lineItems.push({ product, quantity: item.quantity });
  }

  const subtotal = lineItems.reduce((s, l) => s + l.product.price * l.quantity, 0);
  const weightGrams = lineItems.reduce((s, l) => s + l.product.weightGrams * l.quantity, 0);
  const shipping = quoteShipping({ department: data.department, subtotal, weightGrams });

  // Cupón (opcional)
  let discount = 0;
  let couponCode: string | null = null;
  if (data.couponCode) {
    const coupon = await prisma.coupon.findUnique({ where: { code: data.couponCode.toUpperCase() } });
    const result = evaluateCoupon(coupon, subtotal);
    if (!result.valid) return NextResponse.json({ error: result.reason || "Cupón inválido" }, { status: 400 });
    discount = result.discount;
    couponCode = result.code ?? null;
  }

  const total = Math.max(0, subtotal - discount) + shipping.cost;

  // Determinar proveedor efectivo (fallback a WhatsApp si no hay llaves)
  let provider: "WOMPI" | "MERCADOPAGO" | "WHATSAPP" = data.paymentProvider;
  if (provider === "WOMPI" && !wompiConfigured()) provider = "WHATSAPP";
  if (provider === "MERCADOPAGO" && !mercadoPagoConfigured()) provider = "WHATSAPP";

  const orderId = generateOrderId();

  await prisma.order.create({
    data: {
      id: orderId,
      userId: user?.id ?? null,
      email: data.email.toLowerCase(),
      customerName: data.customerName,
      phone: data.phone,
      department: data.department,
      city: data.city,
      address: data.address,
      subtotal,
      shippingCost: shipping.cost,
      discount,
      total,
      couponCode,
      paymentProvider: provider,
      status: "PENDING_PAYMENT",
      items: {
        create: lineItems.map((l) => ({
          productId: l.product.id,
          name: l.product.name,
          price: l.product.price,
          quantity: l.quantity,
        })),
      },
    },
  });

  if (couponCode) {
    await prisma.coupon.update({
      where: { code: couponCode },
      data: { usedCount: { increment: 1 } },
    }).catch(() => {});
  }

  sendOrderConfirmationEmail(data.email, { id: orderId, total, customerName: data.customerName }).catch(() => {});

  // Generar medio de pago
  try {
    if (provider === "WOMPI") {
      const url = buildWompiCheckoutUrl({
        reference: orderId,
        amountCOP: total,
        redirectUrl: `${SITE}/seguimiento?order=${orderId}`,
        customerEmail: data.email,
        customerName: data.customerName,
        phone: data.phone,
      });
      return NextResponse.json({ orderId, provider, redirectUrl: url });
    }
    if (provider === "MERCADOPAGO") {
      const pref = await createMercadoPagoPreference({
        reference: orderId,
        payerEmail: data.email,
        items: lineItems.map((l) => ({
          title: l.product.name,
          quantity: l.quantity,
          unit_price: l.product.price,
        })),
        redirectBase: SITE,
        notificationUrl: `${SITE}/api/webhooks/mercadopago`,
      });
      return NextResponse.json({ orderId, provider, redirectUrl: pref.url });
    }
  } catch (e) {
    // Si falla la pasarela, el pedido queda creado y se coordina por WhatsApp
    console.error("payment error", e);
  }

  // WhatsApp (o fallback)
  const lines = lineItems.map((l) => `• ${l.quantity} × ${l.product.name} — ${formatCOP(l.product.price * l.quantity)}`).join("\n");
  const message = `Hola, quiero confirmar mi pedido *${orderId}* en zijanestudio:\n\n${lines}\n\nEnvío: ${shipping.cost === 0 ? "Gratis" : formatCOP(shipping.cost)}${discount ? `\nDescuento: -${formatCOP(discount)}` : ""}\n*Total: ${formatCOP(total)}*\n\nDatos de envío:\n${data.customerName} — ${data.phone}\n${data.address}, ${data.city}, ${data.department}`;
  return NextResponse.json({ orderId, provider: "WHATSAPP", whatsappUrl: whatsappLink(message) });
}
