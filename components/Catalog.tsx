"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import { cn } from "@/lib/utils";

type Sort = "relevancia" | "precio-asc" | "precio-desc" | "nombre";

export default function Catalog({
  products,
  initialBrand,
  initialQuery,
}: {
  products: Product[];
  initialBrand?: string;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery ?? "");
  const [brand, setBrand] = useState<string>(initialBrand ?? "");
  const [category, setCategory] = useState<Category | "">("");
  const [sort, setSort] = useState<Sort>("relevancia");
  const [panel, setPanel] = useState(false);

  const BRANDS = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))),
    [products]
  );
  const CATEGORIES = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))),
    [products]
  );

  const list = useMemo(() => {
    let out = products;

    if (query.trim()) {
      const q = query.toLowerCase();
      out = out.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.line.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.concern.some((c) => c.toLowerCase().includes(q)) ||
          p.hairType.some((c) => c.toLowerCase().includes(q))
      );
    }
    if (brand) out = out.filter((p) => p.brand === brand);
    if (category) out = out.filter((p) => p.category === category);

    switch (sort) {
      case "precio-asc":
        out = [...out].sort((a, b) => a.price - b.price);
        break;
      case "precio-desc":
        out = [...out].sort((a, b) => b.price - a.price);
        break;
      case "nombre":
        out = [...out].sort((a, b) => a.name.localeCompare(b.name));
        break;
    }
    return out;
  }, [products, query, brand, category, sort]);

  const activeFilters = (brand ? 1 : 0) + (category ? 1 : 0);

  const filters = (
    <div className="space-y-8">
      <FilterGroup title="Marca">
        <Chip active={brand === ""} onClick={() => setBrand("")}>
          Todas
        </Chip>
        {BRANDS.map((b) => (
          <Chip key={b} active={brand === b} onClick={() => setBrand(b)}>
            {b}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup title="Categoría">
        <Chip active={category === ""} onClick={() => setCategory("")}>
          Todas
        </Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c} active={category === c} onClick={() => setCategory(c)}>
            {c}
          </Chip>
        ))}
      </FilterGroup>
      {activeFilters > 0 && (
        <button
          onClick={() => {
            setBrand("");
            setCategory("");
          }}
          className="text-xs uppercase tracking-widest text-gold hover:text-gold-light"
        >
          Limpiar filtros
        </button>
      )}
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
      <aside className="hidden lg:block">{filters}</aside>

      <div>
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/40" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre, línea o necesidad…"
              className="field pl-11"
              aria-label="Buscar productos"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="field sm:w-56"
            aria-label="Ordenar"
          >
            <option value="relevancia">Ordenar por: relevancia</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
            <option value="nombre">Nombre A–Z</option>
          </select>
          <button
            onClick={() => setPanel(true)}
            className="btn-ghost lg:hidden"
            aria-label="Abrir filtros"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filtros
            {activeFilters > 0 && (
              <span className="ml-1 rounded-full bg-gold px-1.5 text-[0.6rem] text-ink">
                {activeFilters}
              </span>
            )}
          </button>
        </div>

        <p className="mb-6 text-xs uppercase tracking-widest text-cream/40">
          {list.length} {list.length === 1 ? "producto" : "productos"}
        </p>

        {list.length === 0 ? (
          <div className="card px-6 py-20 text-center">
            <p className="text-cream/60">No encontramos productos con esos criterios.</p>
            <button
              onClick={() => {
                setQuery("");
                setBrand("");
                setCategory("");
              }}
              className="btn-outline mt-6"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
            {list.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>

      {/* Panel de filtros móvil */}
      {panel && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/70" onClick={() => setPanel(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-y-auto border-t border-white/10 bg-charcoal p-6">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-display text-xl">Filtros</span>
              <button onClick={() => setPanel(false)} aria-label="Cerrar filtros">
                <X className="h-5 w-5 text-cream/70" />
              </button>
            </div>
            {filters}
            <button onClick={() => setPanel(false)} className="btn-gold mt-8 w-full">
              Ver {list.length} productos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow mb-3">{title}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "border px-3 py-1.5 text-xs transition",
        active
          ? "border-gold bg-gold text-ink"
          : "border-white/15 text-cream/70 hover:border-gold/50"
      )}
    >
      {children}
    </button>
  );
}
