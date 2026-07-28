import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { buildInvoiceHtml } from "@/lib/invoice";
import { STATUS_LABEL } from "@/lib/orders";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true },
  });
  if (!order) return new Response("Pedido no encontrado", { status: 404 });

  const owner = user && (user.role === "ADMIN" || order.userId === user.id);
  if (!owner) return new Response("No autorizado", { status: 403 });

  const html = buildInvoiceHtml({
    ...order,
    status: STATUS_LABEL[order.status],
  });
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
