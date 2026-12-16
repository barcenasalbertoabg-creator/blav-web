import type { MetadataRoute } from "next";
import { getPropiedadSlugs } from "@/lib/propiedades";
import { getProjectSlugs } from "@/lib/projects";
import { getArticuloSlugs } from "@/lib/articulos";
import { ARTICULOS_ESPECIALES } from "@/lib/articulos-especiales";
import { LANDINGS } from "@/lib/landings";

const BASE = "https://blav.com.mx";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const estaticas = [
    { path: "", priority: 1 },
    { path: "/propiedades", priority: 0.9 },
    { path: "/propiedades/cerradas", priority: 0.5 },
    ...LANDINGS.map((l) => ({ path: `/${l.slug}`, priority: 0.9 })),
    { path: "/proyectos", priority: 0.8 },
    { path: "/opinion-de-valor", priority: 0.8 },
    { path: "/vende-tu-propiedad", priority: 0.8 },
    { path: "/blog", priority: 0.7 },
    { path: "/nosotros", priority: 0.6 },
    { path: "/contacto", priority: 0.6 },
    { path: "/aviso-de-privacidad", priority: 0.2 },
  ].map((p) => ({
    url: `${BASE}${p.path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p.priority,
  }));

  const [props, proys, arts] = await Promise.all([
    getPropiedadSlugs(),
    getProjectSlugs(),
    getArticuloSlugs(),
  ]);

  const dinamicas = [
    ...props.map((s) => ({ url: `${BASE}/propiedades/${s}`, priority: 0.8 })),
    ...proys.map((s) => ({ url: `${BASE}/proyectos/${s}`, priority: 0.7 })),
    ...Array.from(new Set([...ARTICULOS_ESPECIALES.map((a) => a.slug), ...arts])).map((s) => ({ url: `${BASE}/blog/${s}`, priority: 0.6 })),
  ].map((d) => ({ ...d, lastModified: now, changeFrequency: "weekly" as const }));

  return [...estaticas, ...dinamicas];
}
