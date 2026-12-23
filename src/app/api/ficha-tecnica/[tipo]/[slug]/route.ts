import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import fs from "fs";
import path from "path";
import { getPropiedadBySlug } from "@/lib/propiedades";
import { getProjectBySlug } from "@/lib/projects";
import {
  generarFolio,
  extractCoordsFromMapsUrl,
  portableTextToPlain,
  formatPrecio,
} from "@/lib/pdf/utils";
import { createFichaTecnicaElement, MAPA_W, MAPA_H, type FichaTecnicaDocProps } from "@/lib/pdf/FichaTecnicaDoc";
import { armarMapa, bajarFoto, type Foto } from "@/lib/pdf/imagenes";
import type { Propiedad, OperacionPropiedad } from "@/types/propiedad";
import type { Project } from "@/types/project";
import type { PortableTextBlock } from "@/types/project";
import { TIPO_LABEL } from "@/types/propiedad";

// Prevent Next.js from caching this route — the ?contacto param must always be read fresh
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

type Params = { tipo: string; slug: string };

const OPERACION_MAP: Record<OperacionPropiedad, string> = {
  venta: "EN VENTA",
  renta: "EN RENTA",
  preventa: "EN PREVENTA",
};

const ESTADO_MAP: Record<string, string> = {
  reservado: "APARTADA",
  vendido: "VENDIDA",
  rentado: "RENTADA",
  cerrado: "NO DISPONIBLE",
};

const MAX_FOTOS = 20;

const EMOJIS = new RegExp("[\\u{1F000}-\\u{1FAFF}\\u{2190}-\\u{2BFF}\\u{FE0F}\\u{200D}\\u{20E3}\\u{E0020}-\\u{E007F}]", "gu");

/** Quita emojis y símbolos que las tipografías del PDF no tienen. */
function limpiar(t: string): string {
  return t
    .replace(EMOJIS, "")
    .replace(/[ \t]+/g, " ")
    .replace(/^ +| +$/gm, "")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

/** Acorta sin partir frases: corta en el último punto que quepa. */
function acortar(t: string, max: number): string {
  if (t.length <= max) return t;
  const corte = t.slice(0, max);
  const punto = Math.max(corte.lastIndexOf(". "), corte.lastIndexOf(".\n"), corte.lastIndexOf("! "), corte.lastIndexOf("? "));
  if (punto > max * 0.55) return corte.slice(0, punto + 1);
  return corte.slice(0, corte.lastIndexOf(" ")).replace(/[,;:]$/, "") + "…";
}

async function bajarFotos(urls: string[]): Promise<Foto[]> {
  const unicas = Array.from(new Set(urls.filter(Boolean))).slice(0, MAX_FOTOS);
  // Las primeras salen grandes en la portada; el resto, en la galería.
  const fotos = await Promise.all(unicas.map((u, i) => bajarFoto(u, i < 3 ? 1100 : 760)));
  return fotos.filter((f): f is Foto => !!f);
}

function imgToBase64(filename: string): string {
  const filePath = path.join(process.cwd(), "public", "images", filename);
  const buffer = fs.readFileSync(filePath);
  const ext = path.extname(filename).slice(1).toLowerCase();
  const mime = ext === "png" ? "image/png" : "image/jpeg";
  return `data:${mime};base64,${buffer.toString("base64")}`;
}

function resolveCoords(
  coordenadas?: { lat: number; lng: number } | null,
  mapsUrl?: string | null
): { lat: number; lng: number } | null {
  if (coordenadas?.lat && coordenadas?.lng) return coordenadas;
  if (mapsUrl) return extractCoordsFromMapsUrl(mapsUrl);
  return null;
}

export async function GET(req: NextRequest, { params }: { params: Params }) {
  const { tipo, slug } = params;
  const contactoParam = req.nextUrl.searchParams.get("contacto");
  const incluirContacto = contactoParam !== "false";

  if (tipo !== "propiedad" && tipo !== "proyecto") {
    return new NextResponse("Tipo inválido", { status: 400 });
  }

  // ── Fetch data ──────────────────────────────────────────────────
  const docData: Propiedad | Project | null =
    tipo === "propiedad"
      ? await getPropiedadBySlug(slug)
      : await getProjectBySlug(slug);

  if (!docData) {
    return new NextResponse("No encontrado", { status: 404 });
  }

  // ── Static assets ────────────────────────────────────────────────
  const logoBase64 = imgToBase64("logo-blav.png");
  const albertoBase64 = incluirContacto ? imgToBase64("alberto-barcenas.png") : null;

  // ── QR code ──────────────────────────────────────────────────────
  const pageUrl =
    tipo === "propiedad"
      ? `https://blav.com.mx/propiedades/${slug}`
      : `https://blav.com.mx/proyectos/${slug}`;
  const qrDataUrl = await QRCode.toDataURL(pageUrl, { margin: 1, width: 240 });

  // ── Datos, fotos y mapa ──────────────────────────────────────────
  const coords = resolveCoords(docData.ubicacion?.coordenadas, docData.ubicacion?.maps_url);
  const portada = docData.imagen_portada;
  const [fotos, mapa] = await Promise.all([
    bajarFotos([portada, ...(docData.imagenes ?? [])]),
    coords ? armarMapa(coords.lat, coords.lng, MAPA_W, MAPA_H) : Promise.resolve(null),
  ]);

  const descripcion = acortar(
    limpiar(portableTextToPlain(docData.descripcion_larga as PortableTextBlock[] | string | null)),
    mapa ? 760 : 1000,
  );
  const comunes = {
    ubicacionTexto: [docData.ubicacion?.zona, docData.ubicacion?.ciudad].filter(Boolean).join(" · "),
    ubicacionDescripcion: docData.ubicacion?.descripcion ? acortar(limpiar(docData.ubicacion.descripcion), 170) : null,
    fotos,
    mapa,
    folio: generarFolio(slug),
    descripcion,
    amenidades: (docData.amenidades ?? []).map(limpiar).filter(Boolean).slice(0, 16),
    pageUrl,
    qrDataUrl,
    logoBase64,
    albertoBase64,
    incluirContacto,
  };

  let docProps: FichaTecnicaDocProps;

  if (tipo === "propiedad") {
    const p = docData as Propiedad;
    const nota = p.nota_precio?.trim() ?? "";
    const desde = /^desde/i.test(nota);
    const hayPrecio = !!(p.mostrar_precio && p.precio);

    const specs = [
      p.recamaras != null ? { label: "Recámaras", valor: String(p.recamaras) } : null,
      p.banos != null ? { label: "Baños", valor: String(p.banos) } : null,
      p.medios_banos ? { label: p.medios_banos === 1 ? "Medio baño" : "Medios baños", valor: String(p.medios_banos) } : null,
      p.estacionamientos != null ? { label: "Estacionamientos", valor: String(p.estacionamientos) } : null,
      p.superficie != null ? { label: "Construcción", valor: `${p.superficie} m²` } : null,
      p.superficie_terreno != null ? { label: "Terreno", valor: `${p.superficie_terreno} m²` } : null,
      p.niveles != null ? { label: "Niveles", valor: String(p.niveles) } : null,
      p.antiguedad ? { label: "Antigüedad", valor: p.antiguedad } : null,
    ].filter(Boolean) as Array<{ label: string; valor: string }>;

    // Igual que en la página: "desde" y "por m²" se muestran junto al precio.
    const detalle = !hayPrecio
      ? null
      : desde
        ? "Precio de lista de la unidad más accesible disponible. Sujeto a cambios y disponibilidad."
        : /por m²/i.test(nota)
          ? nota
          : null;

    docProps = {
      ...comunes,
      titulo: p.titulo,
      subtitulo: [`${TIPO_LABEL[p.tipo].toUpperCase()} ${OPERACION_MAP[p.operacion] ?? p.operacion.toUpperCase()}`, ESTADO_MAP[p.estado]]
        .filter(Boolean)
        .join(" · "),
      etiquetaPrecio: (desde && hayPrecio ? "DESDE" : p.operacion === "renta" ? "RENTA MENSUAL" : "PRECIO") + (hayPrecio && p.moneda === "USD" ? " · USD" : ""),
      precio: hayPrecio ? formatPrecio(p.precio as number, p.moneda) : limpiar(nota) || "A consultar",
      detallePrecio: detalle,
      specs,
      mantenimiento: p.mantenimiento && p.operacion === "venta" ? formatPrecio(p.mantenimiento, "MXN") + " al mes" : null,
    };
  } else {
    const proj = docData as Project;
    docProps = {
      ...comunes,
      titulo: proj.nombre,
      subtitulo: `PROYECTO ${(proj.categoria ?? "").toUpperCase()}`.trim(),
      etiquetaPrecio: proj.precio_desde ? "DESDE" : "PRECIO",
      precio: proj.precio_desde ? formatPrecio(proj.precio_desde, proj.moneda) : limpiar(proj.nota_precio ?? "") || "A consultar",
      detallePrecio: proj.precio_desde ? "Precio sujeto a cambios y disponibilidad." : null,
      specs: (proj.caracteristicas ?? []).slice(0, 8).map(({ label, valor }) => ({ label, valor })),
      mantenimiento: null,
    };
  }

  // Los navegadores internos de Facebook, Instagram y similares no saben bajar
  // archivos: ahí el PDF se abre en pantalla en lugar de descargarse.
  const ua = req.headers.get("user-agent") ?? "";
  const enApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|BytedanceWebview|LinkedInApp/i.test(ua);

  // ── Render ───────────────────────────────────────────────────────
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pdfBuffer = await renderToBuffer(createFichaTecnicaElement(docProps) as any);
    return new NextResponse(new Uint8Array(pdfBuffer as Buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${enApp ? "inline" : "attachment"}; filename="${incluirContacto ? "Ficha-BLAV" : "Ficha"}-${slug}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[ficha-tecnica] render error:", err);
    return new NextResponse("Error al generar el PDF", { status: 500 });
  }
}
