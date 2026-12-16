import type { Metadata } from "next";
import Articulo from "./Articulo";
import { ARTICULO_RENTAS_JUSTAS as a } from "@/lib/articulos-especiales";

const url = `https://blav.com.mx/blog/${a.slug}`;
const imagen = `https://blav.com.mx${a.imagen_portada}`;

export const metadata: Metadata = {
  title: a.seo.titulo,
  description: a.seo.descripcion,
  alternates: { canonical: url },
  openGraph: {
    title: a.seo.titulo,
    description: a.seo.descripcion,
    images: [{ url: imagen, width: 1200, height: 630 }],
    url,
    type: "article",
    publishedTime: a.fecha,
  },
  twitter: { card: "summary_large_image", title: a.seo.titulo, description: a.seo.descripcion, images: [imagen] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "NewsArticle",
  headline: a.titulo,
  description: a.seo.descripcion,
  image: [imagen],
  datePublished: a.fecha,
  author: { "@type": "Person", name: "Alberto Bárcenas" },
  publisher: { "@type": "Organization", name: "BLAV Bienes Raíces", url: "https://blav.com.mx" },
  mainEntityOfPage: url,
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Articulo />
    </>
  );
}
