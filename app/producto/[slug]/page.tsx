import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelated } from "@/lib/catalog";
import { serializeProduct } from "@/lib/serialize";
import { prisma } from "@/lib/prisma";
import { formatCOP } from "@/lib/utils";
import ProductDetail from "@/components/ProductDetail";
import ProductCard from "@/components/ProductCard";
import ReviewsSection from "@/components/ReviewsSection";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: "Producto no encontrado" };
  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: `${product.name} · ${product.brand}`,
      description: product.description,
    },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const raw = await getProductBySlug(params.slug);
  if (!raw || !raw.active) notFound();
  const product = serializeProduct(raw);
  const related = (await getRelated(raw)).map(serializeProduct);

  const reviews = await prisma.review.findMany({
    where: { productId: raw.id, status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    include: { photos: true, user: { select: { name: true } } },
    take: 30,
  });

  const reviewData = reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    title: r.title,
    body: r.body,
    author: r.user.name,
    createdAt: r.createdAt.toISOString(),
    photos: r.photos.map((p: { url: string }) => p.url),
  }));
  const avg =
    reviewData.length > 0
      ? reviewData.reduce((s, r) => s + r.rating, 0) / reviewData.length
      : 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand },
    description: product.description,
    offers: {
      "@type": "Offer",
      priceCurrency: "COP",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    ...(reviewData.length > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: avg.toFixed(1),
        reviewCount: reviewData.length,
      },
    }),
  };

  return (
    <div className="container-page py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <p className="mb-8 text-xs uppercase tracking-widest text-cream/40">
        {product.brand} · {product.line} · {formatCOP(product.price)}
      </p>
      <ProductDetail product={product} />

      <ReviewsSection
        productId={raw.id}
        reviews={reviewData}
        average={avg}
      />

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-8 font-display text-3xl text-cream">También te puede gustar</h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
