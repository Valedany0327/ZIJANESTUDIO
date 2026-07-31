import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCOP } from "@/lib/utils";
import { STATUS_LABEL, } from "@/lib/orders";
import type { OrderStatus } from "@prisma/client";
export const dynamic = "force-dynamic";

const PAID_STATUSES = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] as const;

export default async function AdminDashboard() {
  const [paidOrders, allOrdersCount, customers, lowStock, recent] = await Promise.all([
    prisma.order.findMany({
      where: { status: { in: PAID_STATUSES as unknown as OrderStatus[] } },
      select: { total: true, createdAt: true },
    }),
    prisma.order.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.findMany({
      where: { active: true, stock: { lte: 5 } },
      orderBy: { stock: "asc" },
      take: 8,
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { items: true },
    }),
  ]);

  const revenue = paidOrders.reduce((s, o) => s + o.total, 0);

  // Ventas de los últimos 6 meses
  const now = new Date();
  const months: { label: string; total: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = new Intl.DateTimeFormat("es-CO", { month: "short" }).format(d);
    const total = paidOrders
      .filter((o) => o.createdAt.getFullYear() === d.getFullYear() && o.createdAt.getMonth() === d.getMonth())
      .reduce((s, o) => s + o.total, 0);
    months.push({ label, total });
  }
  const maxMonth = Math.max(1, ...months.map((m) => m.total));

  const dateFmt = (d: Date) => new Intl.DateTimeFormat("es-CO", { dateStyle: "short" }).format(d);

  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Ventas confirmadas" value={formatCOP(revenue)} />
        <Kpi label="Pedidos pagados" value={String(paidOrders.length)} />
        <Kpi label="Pedidos totales" value={String(allOrdersCount)} />
        <Kpi label="Clientes" value={String(customers)} />
      </div>

      {/* Ventas por mes */}
      <section className="card p-6">
        <h2 className="mb-6 font-display text-xl text-cream">Ventas (últimos 6 meses)</h2>
        <div className="flex items-end gap-4" style={{ height: 180 }}>
          {months.map((m) => (
            <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex w-full flex-1 items-end">
                <div className="w-full rounded-t bg-gradient-to-t from-gold-dark to-gold"
                  style={{ height: `${(m.total / maxMonth) * 100}%`, minHeight: m.total > 0 ? 4 : 0 }}
                  title={formatCOP(m.total)} />
              </div>
              <span className="text-[0.65rem] uppercase tracking-widest text-cream/45">{m.label}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Pedidos recientes */}
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl text-cream">Pedidos recientes</h2>
            <Link href="/admin/pedidos" className="text-xs uppercase tracking-widest text-gold hover:text-gold-light">Ver todos</Link>
          </div>
          <div className="space-y-3">
            {recent.length === 0 ? (
              <p className="text-sm text-cream/50">Aún no hay pedidos.</p>
            ) : (
              recent.map((o) => (
                <div key={o.id} className="flex items-center justify-between border-b border-white/8 pb-3 text-sm">
                  <div>
                    <p className="text-cream">{o.id}</p>
                    <p className="text-xs text-cream/45">{o.customerName} · {dateFmt(o.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gold">{formatCOP(o.total)}</p>
                    <p className="text-[0.65rem] uppercase tracking-widest text-cream/45">{STATUS_LABEL[o.status]}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Bajo stock */}
        <section className="card p-6">
          <h2 className="mb-4 font-display text-xl text-cream">Inventario bajo</h2>
          <div className="space-y-3">
            {lowStock.length === 0 ? (
              <p className="text-sm text-cream/50">Todo el inventario está en buen nivel.</p>
            ) : (
              lowStock.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-sm">
                  <span className="text-cream/70">{p.name}</span>
                  <span className={p.stock === 0 ? "text-red-400" : "text-gold"}>{p.stock} u.</span>
                </div>
              ))
            )}
          </div>
          <Link href="/admin/productos" className="mt-5 inline-block text-xs uppercase tracking-widest text-gold hover:text-gold-light">
            Gestionar productos →
          </Link>
        </section>
      </div>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-6">
      <p className="text-xs uppercase tracking-widest text-cream/45">{label}</p>
      <p className="mt-2 font-display text-2xl text-gold">{value}</p>
    </div>
  );
}
