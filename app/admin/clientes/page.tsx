import { prisma } from "@/lib/prisma";
import { formatCOP } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const users = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    include: {
      orders: { select: { total: true, status: true } },
      _count: { select: { orders: true } },
    },
    take: 200,
  });
  const dateFmt = (d: Date) => new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(d);
  const PAID = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"];

  return (
    <div>
      <h2 className="mb-6 font-display text-2xl text-cream">Clientes ({users.length})</h2>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[600px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase tracking-widest text-cream/45">
              <th className="p-4">Cliente</th><th className="p-4">Correo</th>
              <th className="p-4">Pedidos</th><th className="p-4">Total gastado</th><th className="p-4">Registro</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan={5} className="p-6 text-center text-cream/50">Aún no hay clientes registrados.</td></tr>
            ) : (
              users.map((u) => {
                const spent = u.orders.filter((o: { status: string }) => PAID.includes(o.status)).reduce((s: number, o: { total: number }) => s + o.total, 0);
                return (
                  <tr key={u.id} className="border-b border-white/5">
                    <td className="p-4 text-cream">{u.name}</td>
                    <td className="p-4 text-cream/60">{u.email}</td>
                    <td className="p-4 text-cream/70">{u._count.orders}</td>
                    <td className="p-4 text-gold">{formatCOP(spent)}</td>
                    <td className="p-4 text-cream/50">{dateFmt(u.createdAt)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
