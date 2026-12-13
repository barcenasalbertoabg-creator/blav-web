import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPropiedades } from "@/lib/propiedades";
import { LANDINGS, getLanding, propiedadesDeLanding } from "@/lib/landings";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import PropiedadCard from "@/components/propiedades/PropiedadCard";

export const revalidate = 300;
export const dynamicParams = false;

interface Props {
  params: { landing: string };
}

export function generateStaticParams() {
  return LANDINGS.map((l) => ({ landing: l.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const l = getLanding(params.landing);
  if (!l) return {};
  const url = `https://blav.com.mx/${l.slug}`;
  return {
    title: l.titulo,
    description: l.descripcion,
    alternates: { canonical: url },
    openGraph: { title: l.titulo, description: l.descripcion, url, type: "website" },
  };
}

export default async function LandingPage({ params }: Props) {
  const l = getLanding(params.landing);
  if (!l) notFound();
  const lista = propiedadesDeLanding(l, await getAllPropiedades());
  const wa = buildWhatsAppUrl(l.whatsapp);

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: l.h1,
    itemListElement: lista.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://blav.com.mx/propiedades/${p.slug}`,
      name: p.titulo,
    })),
  };

  return (
    <div className="pt-16 md:pt-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
      <section className="py-14 md:py-20 bg-blav-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-3">
            <Link href="/propiedades">Propiedades</Link>
          </p>
          <h1 className="section-title mb-4">{l.h1}</h1>
          {l.intro.map((t) => (
            <p key={t} className="section-subtitle max-w-3xl mb-3">
              {t}
            </p>
          ))}
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-gold mt-4 inline-block">
            Escríbenos por WhatsApp
          </a>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {lista.length ? (
            <>
              <p className="font-sans text-sm text-blav-grayMid mb-6">
                {lista.length} {lista.length === 1 ? "opción disponible" : "opciones disponibles"}
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {lista.map((p) => (
                  <PropiedadCard key={p.slug} propiedad={p} />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="font-display text-2xl text-blav-black mb-3">
                En este momento no tenemos opciones publicadas aquí
              </p>
              <p className="font-sans text-blav-grayMid mb-6">
                Constantemente entran propiedades nuevas. Escríbenos y te avisamos en cuanto haya una que te sirva.
              </p>
              <Link href="/propiedades" className="btn-gold">
                Ver todo el catálogo
              </Link>
            </div>
          )}
        </div>
      </section>

      {l.faq && (
        <section className="pb-12">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: l.faq.map((f) => ({
                  "@type": "Question",
                  name: f.p,
                  acceptedAnswer: { "@type": "Answer", text: f.r },
                })),
              }),
            }}
          />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl text-blav-black mb-4">Preguntas frecuentes</h2>
            {l.faq.map((f) => (
              <div key={f.p} className="mb-4 max-w-3xl">
                <h3 className="font-sans font-semibold text-blav-black mb-1">{f.p}</h3>
                <p className="font-sans text-blav-grayMid">{f.r}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-xl text-blav-black mb-3">Búsquedas relacionadas</h2>
          <ul className="flex flex-wrap gap-2 mb-6">
            {LANDINGS.filter((x) => x.slug !== l.slug).map((x) => (
              <li key={x.slug}>
                <Link href={`/${x.slug}`} className="font-sans text-sm border border-blav-black/20 px-3 py-1.5 hover:border-gold">
                  {x.h1}
                </Link>
              </li>
            ))}
          </ul>
          <p className="font-sans text-xs text-blav-grayMid">También nos encuentras como: {l.palabras.join(" · ")}.</p>
        </div>
      </section>
    </div>
  );
}
