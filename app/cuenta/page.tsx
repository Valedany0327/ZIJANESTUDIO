import Link from "next/link";
import { redirect } from "next/navigation";
import { Package, Heart, FileText } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatCOP } from "@/lib/utils";
import { STATUS_LABEL } from "@/lib/orders";
import SignOutButton from "@/components/SignOutButton";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar?callbackUrl=/cuenta");

  const [orders, wishlist] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.wishlistItem.findMany({
      where: { userId: user.id },
      include: { product: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const dateFmt = (d: Date) =>
    new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(d);

  return (
    <div className="container-page py-14">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Mi cuenta</p>
          <h1 className="mt-2 font-display text-4xl text-cream">Hola, {user.name}</h1>
          <p className="mt-1 text-sm text-cream/50">{user.email}</p>
        </div>
        <div className="flex gap-3">
          {user.role === "ADMIN" && (
            <Link href="/admin" className="btn-outline">Panel admin</Link>
          )}
          <SignOutButton />
        </div>
      </div>

      {/* Pedidos */}
      <section className="mb-14">
        <h2 className="mb-5 flex items-center gap-2 font-display text-2xl text-cream">
          <Package className="h-5 w-5 text-gold" /> Mis pedidos
        </h2>
        {orders.length === 0 ? (
          <div className="card px-6 py-12 text-center text-cream/55">
            Aún no tienes pedidos.{" "}
            <Link href="/catalogo" className="text-gold hover:text-gold-light">Ir al catálogo</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="card p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-gold">{o.id}</p>
                    <p className="text-xs text-cream/45">{dateFmt(o.createdAt)}</p>
                  </div>
                  <span className="rounded-full border border-white/12 px-3 py-1 text-xs uppercase tracking-widest text-cream/70">
                    {STATUS_LABEL[o.status]}
                  </span>
                </div>
                <div className="mt-4 space-y-1 text-sm text-cream/65">
                  {o.items.map((i: { id: string; name: string; price: number; quantity: number }) => (
                    <div key={i.id} className="flex justify-between">
                      <span>{i.quantity}× {i.name}</span>
                      <span>{formatCOP(i.price * i.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="font-display text-lg text-gold">{formatCOP(o.total)}</span>
                  <div className="flex gap-3">
                    <a href={`/api/invoice/${o.id}`} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs uppercase tracking-widest text-cream/60 hover:text-gold">
                      <FileText className="h-3.5 w-3.5" /> Factura
                    </a>
                    <Link href={`/seguimiento?order=${o.id}`}
                      className="text-xs uppercase tracking-widest text-gold hover:text-gold-light">
                      Seguir
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Lista de deseos */}
      <section>
        <h2 className="mb-5 flex items-center gap-2 font-display text-2xl text-cream">
          <Heart className="h-5 w-5 text-gold" /> Lista de deseos
        </h2>
        {wishlist.length === 0 ? (
          <p className="text-cream/55">No has guardado productos en tu cuenta.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {wishlist.map((w) => (
              <Link key={w.id} href={`/producto/${w.product.slug}`}
                className="card p-4 transition hover:border-gold/40">
                <p className="text-[0.6rem] uppercase tracking-widest text-cream/45">{w.product.brand}</p>
                <p className="mt-1 text-sm text-cream">{w.product.name}</p>
                <p className="mt-2 text-sm text-gold">{formatCOP(w.product.price)}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
