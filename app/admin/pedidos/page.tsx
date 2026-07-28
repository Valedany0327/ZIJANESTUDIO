import { prisma } from "@/lib/prisma";
import { formatCOP } from "@/lib/utils";
import OrderStatusControl from "@/components/admin/OrderStatusControl";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
    take: 100,
  });
  const dateFmt = (d: Date) => new Intl.DateTimeFormat("es-CO", { dateStyle: "short", timeStyle: "short" }).format(d);

  return (
    <div>
      <h2 className="mb-6 font-display text-2xl text-cream">Pedidos</h2>
      <div className="space-y-4">
        {orders.length === 0 ? (
          <p className="text-cream/50">Aún no hay pedidos.</p>
        ) : (
          orders.map((o) => (
            <div key={o.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-gold">{o.id}</p>
                  <p className="text-xs text-cream/45">{dateFmt(o.createdAt)} · {o.paymentProvider}</p>
                  <p className="mt-2 text-sm text-cream/70">{o.customerName} · {o.phone}</p>
                  <p className="text-xs text-cream/45">{o.address}, {o.city}, {o.department}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-xl text-gold">{formatCOP(o.total)}</p>
                  <div className="mt-2">
                    <OrderStatusControl orderId={o.id} status={o.status} />
                  </div>
                  <a href={`/api/invoice/${o.id}`} target="_blank" rel="noopener noreferrer"
                    className="mt-2 inline-block text-xs uppercase tracking-widest text-cream/50 hover:text-gold">
                    Ver factura
                  </a>
                </div>
              </div>
              <div className="mt-4 border-t border-white/8 pt-3 text-sm text-cream/60">
                {o.items.map((i: { id: string; name: string; quantity: number }) => (
                  <span key={i.id} className="mr-4 inline-block">{i.quantity}× {i.name}</span>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
