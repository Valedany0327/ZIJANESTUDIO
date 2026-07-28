import { prisma } from "@/lib/prisma";
import { sendOrderStatusEmail } from "@/lib/email";
import type { OrderStatus } from "@prisma/client";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Pendiente de pago",
  PAID: "Pago confirmado",
  PREPARING: "En preparación",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
};

export const STATUS_FLOW: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PAID",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
];

/** Marca un pedido como pagado de forma idempotente y descuenta inventario. */
export async function markOrderPaid(orderId: string, transactionId?: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) return;
  if (order.status !== "PENDING_PAYMENT") return; // idempotencia

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: { status: "PAID", transactionId: transactionId ?? order.transactionId },
    });
    for (const item of order.items) {
      if (item.productId) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
    }
  });

  sendOrderStatusEmail(order.email, {
    id: order.id,
    status: STATUS_LABEL.PAID,
    customerName: order.customerName,
  }).catch(() => {});
}

/** Cambia el estado de un pedido y notifica al cliente. */
export async function setOrderStatus(orderId: string, status: OrderStatus) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.status === status) return;
  await prisma.order.update({ where: { id: orderId }, data: { status } });
  sendOrderStatusEmail(order.email, {
    id: order.id,
    status: STATUS_LABEL[status],
    customerName: order.customerName,
  }).catch(() => {});
}
