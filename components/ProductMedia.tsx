import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

/**
 * Marcador de imagen premium. Muestra un mosaico con el monograma de la
 * marca y la línea del producto para que la tienda se vea completa sin fotos.
 *
 * Para usar fotos reales: sube las imágenes a /public/products con el nombre
 * indicado en cada producto (campo `image`) y descomenta el bloque <Image />.
 */
export default function ProductMedia({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const monogram = product.brand === "Kérastase" ? "K" : "LP";
  return (
    <div
      className={cn(
        "relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden bg-gradient-to-b from-graphite to-ink",
        className
      )}
    >
      {/* Foto real (opcional):
      <Image src={product.image} alt={product.name} fill className="object-cover" />
      */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(120% 80% at 50% -10%, rgba(198,161,91,0.22), transparent 60%)",
        }}
      />
      <div className="relative flex flex-col items-center gap-3 px-6 text-center">
        <span className="font-display text-6xl font-light text-gold/80">{monogram}</span>
        <span className="text-[0.62rem] uppercase tracking-widest text-cream/45">
          {product.line}
        </span>
      </div>
      <span className="absolute right-3 top-3 border border-gold/40 px-2 py-1 text-[0.55rem] uppercase tracking-widest text-gold">
        Original
      </span>
    </div>
  );
}
