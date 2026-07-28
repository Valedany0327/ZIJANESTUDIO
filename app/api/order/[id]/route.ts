import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Consulta pública de seguimiento por número de pedido.
// El id (ZJ-xxxx-xxx) no es adivinable, funciona como clave de acceso.
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.id.toUpperCase() },
    include: { items: { select: { name: true, quantity: true, price: true } } },
  });
  if (!order) return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 });

  return NextResponse.json({
    id: order.id,
    createdAt: order.createdAt.toISOString(),
    status: order.status,
    subtotal: order.subtotal,
    shippingCost: order.shippingCost,
    discount: order.discount,
    total: order.total,
    items: order.items,
    customerName: order.customerName,
    city: order.city,
    department: order.department,
  });
}
