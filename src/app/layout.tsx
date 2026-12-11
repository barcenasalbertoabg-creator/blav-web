import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "BLAV Bienes Raíces | Inmobiliaria en Querétaro y Guanajuato",
    template: "%s | BLAV Bienes Raíces",
  },
  description:
    "BLAV Bienes Raíces, inmobiliaria en Querétaro y Guanajuato: casas y departamentos en venta y renta, opinión de valor comercial y asesoría en créditos Infonavit y bancarios.",
  metadataBase: new URL("https://blav.com.mx"),
  openGraph: {
    siteName: "BLAV Bienes Raíces",
    locale: "es_MX",
    type: "website",
  },
};

const negocioJsonLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  "@id": "https://blav.com.mx/#inmobiliaria",
  name: "BLAV Bienes Raíces",
  alternateName: ["BLAV", "Blav Bienes Raices", "BLAV Inmobiliaria"],
  url: "https://blav.com.mx",
  logo: "https://blav.com.mx/images/logo-blav.png",
  image: "https://blav.com.mx/images/logo-blav.png",
  description:
    "Inmobiliaria en Querétaro y Guanajuato: compra, venta y renta de casas, departamentos y locales; opinión de valor comercial y asesoría en créditos Infonavit y bancarios.",
  telephone: "+52 442 837 8891",
  email: "abarcenas@blav.com.mx",
  founder: { "@type": "Person", name: "Alberto Bárcenas" },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Querétaro",
    addressRegion: "Querétaro",
    addressCountry: "MX",
  },
  areaServed: [
    { "@type": "State", name: "Querétaro" },
    { "@type": "State", name: "Guanajuato" },
  ],
  sameAs: [
    "https://www.facebook.com/Blavbienesraices",
    "https://www.instagram.com/blavbienesraices",
    "https://www.tiktok.com/@blavbienesraices",
    "https://www.youtube.com/@blavbienesraices",
  ],
};

const sitioJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "BLAV Bienes Raíces",
  alternateName: "BLAV",
  url: "https://blav.com.mx",
  publisher: { "@id": "https://blav.com.mx/#inmobiliaria" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([negocioJsonLd, sitioJsonLd]) }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
