import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { getFeatured } from "@/lib/catalog";
import { serializeProduct } from "@/lib/serialize";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featured = (await getFeatured(4)).map(serializeProduct);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/8">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(60% 60% at 80% 0%, rgba(198,161,91,0.14), transparent 60%)",
          }}
        />
        <div className="container-page relative grid gap-10 py-20 md:grid-cols-12 md:py-28">
          <div className="md:col-span-7">
            <p className="eyebrow animate-fade-up">Kérastase · L'Oréal Professionnel</p>
            <h1 className="mt-5 font-display text-5xl font-light leading-[1.05] text-cream animate-fade-up sm:text-6xl md:text-7xl">
              El ritual profesional,
              <span className="block text-gold">ahora en tu casa.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-cream/60 animate-fade-up">
              Productos capilares 100% originales, seleccionados para cada necesidad.
              Asesoría experta y envíos a toda Colombia.
            </p>
            <div className="mt-9 flex flex-wrap gap-4 animate-fade-up">
              <Link href="/catalogo" className="btn-gold">
                Explorar catálogo <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/catalogo?brand=K%C3%A9rastase" className="btn-outline">
                Ver Kérastase
              </Link>
            </div>
          </div>

          <div className="hidden md:col-span-5 md:block">
            <div className="relative h-full border border-white/8 bg-gradient-to-b from-graphite to-ink">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />
              <div className="flex h-full flex-col items-center justify-center gap-4 p-10 text-center">
                <span className="font-display text-8xl font-light text-gold/80">zj</span>
                <span className="eyebrow">Original garantizado</span>
                <p className="max-w-[16rem] text-sm text-cream/50">
                  Cada referencia proviene de distribución autorizada.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VALUE PROPS */}
      <section className="border-b border-white/8">
        <div className="container-page grid gap-px sm:grid-cols-3">
          <Value icon={ShieldCheck} title="100% originales" text="Distribución autorizada de las marcas." />
          <Value icon={Truck} title="Envíos a todo el país" text="Despacho seguro a toda Colombia." />
          <Value icon={Sparkles} title="Asesoría experta" text="Te guiamos según tu tipo de cabello." />
        </div>
      </section>

      {/* DESTACADOS */}
      <section className="container-page py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="eyebrow">Selección de la casa</p>
            <h2 className="mt-2 font-display text-4xl text-cream">Los más deseados</h2>
          </div>
          <Link
            href="/catalogo"
            className="hidden text-xs uppercase tracking-widest text-gold hover:text-gold-light sm:inline-flex sm:items-center sm:gap-1"
          >
            Ver todo <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* MARCAS */}
      <section className="container-page grid gap-5 pb-20 md:grid-cols-2">
        <BrandCard
          name="Kérastase"
          tagline="Alta cosmética capilar"
          href="/catalogo?brand=K%C3%A9rastase"
          monogram="K"
        />
        <BrandCard
          name="L'Oréal Professionnel"
          tagline="Ciencia de peluquería profesional"
          href="/catalogo?brand=L%27Or%C3%A9al+Professionnel"
          monogram="LP"
        />
      </section>
    </>
  );
}

function Value({
  icon: Icon,
  title,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  text: string;
}) {
  return (
    <div className="flex items-start gap-4 bg-charcoal/40 px-6 py-8">
      <Icon className="mt-1 h-5 w-5 shrink-0 text-gold" />
      <div>
        <p className="text-sm font-medium text-cream">{title}</p>
        <p className="mt-1 text-sm text-cream/50">{text}</p>
      </div>
    </div>
  );
}

function BrandCard({
  name,
  tagline,
  href,
  monogram,
}: {
  name: string;
  tagline: string;
  href: string;
  monogram: string;
}) {
  return (
    <Link
      href={href}
      className="group relative flex min-h-[240px] flex-col justify-between overflow-hidden border border-white/8 bg-gradient-to-br from-graphite to-ink p-8 transition hover:border-gold/40"
    >
      <span className="absolute -right-4 bottom-0 font-display text-[12rem] leading-none text-white/[0.03] transition group-hover:text-gold/10">
        {monogram}
      </span>
      <p className="eyebrow">{tagline}</p>
      <div className="relative">
        <h3 className="font-display text-3xl text-cream group-hover:text-gold">{name}</h3>
        <span className="mt-3 inline-flex items-center gap-1 text-xs uppercase tracking-widest text-gold">
          Descubrir <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
