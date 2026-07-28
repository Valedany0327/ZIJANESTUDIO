"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart, useFavorites } from "@/lib/store";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/catalogo?brand=K%C3%A9rastase", label: "Kérastase" },
  { href: "/catalogo?brand=L%27Or%C3%A9al+Professionnel", label: "L'Oréal Pro" },
  { href: "/seguimiento", label: "Seguimiento" },
];

export default function Navbar() {
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const open = useCart((s) => s.open);
  const favCount = useFavorites((s) => s.ids.length);
  const [mounted, setMounted] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-300",
        scrolled ? "border-white/10 bg-ink/90 backdrop-blur-md" : "border-transparent bg-ink"
      )}
    >
      <div className="container-page flex h-[68px] items-center justify-between gap-4">
        <button
          className="md:hidden text-cream"
          aria-label="Abrir menú"
          onClick={() => setMenu(true)}
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-display text-2xl tracking-wide text-cream">zijane</span>
          <span className="text-[0.6rem] uppercase tracking-widest text-gold">studio</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="text-xs uppercase tracking-widest text-cream/70 transition hover:text-gold"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/catalogo"
            aria-label="Buscar"
            className="grid h-10 w-10 place-items-center text-cream/80 transition hover:text-gold"
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>
          <Link
            href="/favoritos"
            aria-label="Favoritos"
            className="relative grid h-10 w-10 place-items-center text-cream/80 transition hover:text-gold"
          >
            <Heart className="h-[18px] w-[18px]" />
            {mounted && favCount > 0 && <Badge>{favCount}</Badge>}
          </Link>
          <Link
            href="/cuenta"
            aria-label="Mi cuenta"
            className="grid h-10 w-10 place-items-center text-cream/80 transition hover:text-gold"
          >
            <User className="h-[18px] w-[18px]" />
          </Link>
          <button
            onClick={open}
            aria-label="Abrir carrito"
            className="relative grid h-10 w-10 place-items-center text-cream/80 transition hover:text-gold"
          >
            <ShoppingBag className="h-[18px] w-[18px]" />
            {mounted && count > 0 && <Badge>{count}</Badge>}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      {menu && (
        <div className="fixed inset-0 z-50 bg-ink md:hidden">
          <div className="container-page flex h-[68px] items-center justify-between">
            <span className="font-display text-2xl text-cream">zijane studio</span>
            <button aria-label="Cerrar menú" onClick={() => setMenu(false)}>
              <X className="h-5 w-5 text-cream" />
            </button>
          </div>
          <nav className="container-page mt-6 flex flex-col gap-6">
            {LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => setMenu(false)}
                className="font-display text-2xl text-cream transition hover:text-gold"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/favoritos"
              onClick={() => setMenu(false)}
              className="font-display text-2xl text-cream transition hover:text-gold"
            >
              Favoritos
            </Link>
            <Link
              href="/cuenta"
              onClick={() => setMenu(false)}
              className="font-display text-2xl text-cream transition hover:text-gold"
            >
              Mi cuenta
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[0.55rem] font-bold text-ink">
      {children}
    </span>
  );
}
