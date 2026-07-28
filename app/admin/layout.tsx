import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/pedidos", label: "Pedidos" },
  { href: "/admin/productos", label: "Productos" },
  { href: "/admin/clientes", label: "Clientes" },
  { href: "/admin/cupones", label: "Cupones" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar?callbackUrl=/admin");
  if (user.role !== "ADMIN") redirect("/");

  return (
    <div className="container-page py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="eyebrow">Administración</p>
          <h1 className="mt-1 font-display text-3xl text-cream">zijanestudio · Panel</h1>
        </div>
        <Link href="/" className="text-xs uppercase tracking-widest text-cream/50 hover:text-gold">
          ← Ver tienda
        </Link>
      </div>
      <nav className="mb-10 flex flex-wrap gap-2">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href}
            className="border border-white/12 px-4 py-2 text-xs uppercase tracking-widest text-cream/70 transition hover:border-gold/50 hover:text-gold">
            {n.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
