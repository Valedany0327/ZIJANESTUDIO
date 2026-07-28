import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import WhatsAppButton from "@/components/WhatsAppButton";
import Providers from "@/components/Providers";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-display",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://zijanestudio.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "zijane studio · Kérastase y L'Oréal Professionnel en Colombia",
    template: "%s · zijane studio",
  },
  description:
    "Tienda virtual premium de productos capilares 100% originales de Kérastase y L'Oréal Professionnel. Envíos a toda Colombia con pago seguro por PSE, tarjetas, Nequi, Daviplata, Wompi y Mercado Pago.",
  keywords: [
    "Kérastase Colombia",
    "L'Oréal Professionnel Colombia",
    "productos para el cabello",
    "tienda capilar premium",
    "zijane studio",
  ],
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: SITE_URL,
    siteName: "zijane studio",
    title: "zijane studio · Productos capilares premium originales",
    description:
      "Kérastase y L'Oréal Professionnel originales con envío a toda Colombia y pago 100% seguro.",
  },
  twitter: {
    card: "summary_large_image",
    title: "zijane studio",
    description: "Productos capilares premium originales en Colombia.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "zijane studio",
    description:
      "Tienda de productos capilares premium Kérastase y L'Oréal Professionnel en Colombia.",
    url: SITE_URL,
    areaServed: "CO",
    paymentAccepted: "PSE, Tarjeta de crédito, Tarjeta débito, Nequi, Daviplata",
  };

  return (
    <html lang="es-CO" className={`${display.variable} ${sans.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Providers>
          <Navbar />
          <main className="min-h-[70vh]">{children}</main>
          <Footer />
          <CartDrawer />
          <WhatsAppButton />
        </Providers>
      </body>
    </html>
  );
}
