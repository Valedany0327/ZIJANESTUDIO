import Link from "next/link";
import { whatsappLink } from "@/lib/utils";

const PAY = ["PSE", "Visa", "Mastercard", "Nequi", "Daviplata", "Wompi", "Mercado Pago"];

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-charcoal">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-2xl text-cream">zijane studio</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/55">
            Productos capilares 100% originales de Kérastase y L'Oréal Professionnel,
            con asesoría experta y envíos a toda Colombia.
          </p>
          <a
            href={whatsappLink("¡Hola zijane studio!")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline mt-6"
          >
            Escríbenos por WhatsApp
          </a>
        </div>

        <div>
          <p className="eyebrow mb-4">Tienda</p>
          <ul className="space-y-2 text-sm text-cream/60">
            <li>
              <Link href="/catalogo" className="hover:text-gold">
                Catálogo completo
              </Link>
            </li>
            <li>
              <Link href="/favoritos" className="hover:text-gold">
                Favoritos
              </Link>
            </li>
            <li>
              <Link href="/seguimiento" className="hover:text-gold">
                Seguimiento de pedido
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-gold">
                Administración
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-4">Medios de pago</p>
          <div className="flex flex-wrap gap-2">
            {PAY.map((p) => (
              <span
                key={p}
                className="border border-white/12 px-2.5 py-1 text-[0.62rem] uppercase tracking-widest text-cream/60"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="hairline">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-[0.7rem] text-cream/40 sm:flex-row">
          <span>© {new Date().getFullYear()} zijane studio. Todos los derechos reservados.</span>
          <span>Hecho en Colombia · Productos originales garantizados</span>
        </div>
      </div>
    </footer>
  );
}
