"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Star, Loader2, ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Review {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  author: string;
  createdAt: string;
  photos: string[];
}

export default function ReviewsSection({
  productId,
  reviews,
  average,
}: {
  productId: string;
  reviews: Review[];
  average: number;
}) {
  const { status } = useSession();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const dateFmt = (iso: string) =>
    new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(new Date(iso));

  async function submit() {
    if (body.trim().length < 10) {
      setMsg({ type: "err", text: "Escribe al menos 10 caracteres." });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      // Sube fotos primero (si hay)
      const photoUrls: string[] = [];
      for (const file of files.slice(0, 4)) {
        const fd = new FormData();
        fd.append("file", file);
        const up = await fetch("/api/upload", { method: "POST", body: fd });
        if (up.ok) {
          const data = await up.json();
          if (data.url) photoUrls.push(data.url);
        }
      }
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title, body, photos: photoUrls }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "err", text: data.error || "No se pudo enviar." });
      } else {
        setMsg({
          type: "ok",
          text:
            data.status === "APPROVED"
              ? "¡Gracias! Tu reseña ya está publicada."
              : "¡Gracias! Tu reseña será revisada antes de publicarse.",
        });
        setTitle("");
        setBody("");
        setFiles([]);
        setRating(5);
      }
    } catch {
      setMsg({ type: "err", text: "Error de conexión." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Opiniones</p>
          <h2 className="mt-2 font-display text-3xl text-cream">Reseñas de clientes</h2>
        </div>
        {reviews.length > 0 && (
          <div className="flex items-center gap-3">
            <Stars value={Math.round(average)} />
            <span className="text-sm text-cream/60">
              {average.toFixed(1)} · {reviews.length} {reviews.length === 1 ? "reseña" : "reseñas"}
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        {/* Lista */}
        <div className="space-y-6">
          {reviews.length === 0 ? (
            <p className="text-cream/55">Todavía no hay reseñas. Sé el primero en opinar.</p>
          ) : (
            reviews.map((r) => (
              <article key={r.id} className="border-b border-white/8 pb-6">
                <div className="flex items-center justify-between">
                  <Stars value={r.rating} />
                  <span className="text-xs text-cream/40">{dateFmt(r.createdAt)}</span>
                </div>
                {r.title && <h3 className="mt-3 font-medium text-cream">{r.title}</h3>}
                <p className="mt-2 text-sm leading-relaxed text-cream/70">{r.body}</p>
                {r.photos.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {r.photos.map((url) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={url}
                        src={url}
                        alt="Foto de reseña"
                        className="h-20 w-20 rounded object-cover"
                      />
                    ))}
                  </div>
                )}
                <p className="mt-3 text-xs uppercase tracking-widest text-cream/40">{r.author}</p>
              </article>
            ))
          )}
        </div>

        {/* Formulario */}
        <div className="card h-fit p-6">
          <h3 className="font-display text-xl text-cream">Escribe una reseña</h3>
          {status !== "authenticated" ? (
            <p className="mt-4 text-sm text-cream/60">
              <Link href="/ingresar" className="text-gold hover:text-gold-light">
                Inicia sesión
              </Link>{" "}
              para dejar tu opinión.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onMouseEnter={() => setHover(n)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => setRating(n)}
                    aria-label={`${n} estrellas`}
                  >
                    <Star
                      className={cn(
                        "h-6 w-6 transition",
                        (hover || rating) >= n ? "fill-gold text-gold" : "text-cream/30"
                      )}
                    />
                  </button>
                ))}
              </div>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Título (opcional)"
                className="field"
                maxLength={120}
              />
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Cuéntanos tu experiencia con el producto…"
                className="field min-h-[120px] resize-y"
                maxLength={2000}
              />
              <label className="flex cursor-pointer items-center gap-2 text-sm text-cream/60 hover:text-gold">
                <ImagePlus className="h-4 w-4" />
                Agregar fotos (máx 4)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 4))}
                />
              </label>
              {files.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {files.map((f, i) => (
                    <span
                      key={i}
                      className="flex items-center gap-1 border border-white/12 px-2 py-1 text-xs text-cream/60"
                    >
                      {f.name.slice(0, 14)}
                      <button
                        type="button"
                        onClick={() => setFiles(files.filter((_, idx) => idx !== i))}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {msg && (
                <p className={cn("text-sm", msg.type === "ok" ? "text-gold" : "text-red-400")}>
                  {msg.text}
                </p>
              )}
              <button onClick={submit} disabled={busy} className="btn-gold w-full">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Publicar reseña"}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn("h-4 w-4", value >= n ? "fill-gold text-gold" : "text-cream/25")}
        />
      ))}
    </div>
  );
}
