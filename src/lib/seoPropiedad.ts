import type { Propiedad } from "@/types/propiedad";
import { zonaDe, normalizarTexto } from "@/lib/zonas";

// Cómo busca la gente: "casa en renta en Meseta", "depa en renta en Meseta",
// "casa en venta en Meseta". Nadie escribe el condominio, así que la frase
// genérica va primero y el condominio después.
const ZONA_BUSQUEDA: Record<string, string> = {
  "Ciudad Meseta": "Meseta",
};

const TIPO_BUSQUEDA: Record<string, string> = {
  casa: "Casa",
  departamento: "Departamento",
  local: "Local comercial",
  oficina: "Oficina",
  bodega: "Bodega",
  terreno: "Terreno",
};

function operacionTexto(p: Propiedad) {
  return p.operacion === "renta" ? "en renta" : p.operacion === "preventa" ? "en preventa" : "en venta";
}

// Parques industriales del Libramiento Norponiente (Tekno): están en el límite
// con Guanajuato (Apaseo el Grande). Se ubican por el libramiento, que es como
// los busca la gente, y se dice "cerca de Querétaro", no "en Querétaro".
export function esTekno(p: Pick<Propiedad, "titulo">) {
  return /\btekno\b/i.test(p.titulo);
}

function seoTekno(p: Propiedad) {
  const op = operacionTexto(p);
  const [uno, varios] =
    p.tipo === "terreno"
      ? ["Lote industrial", "Lotes industriales"]
      : p.operacion === "renta"
        ? ["Bodega", "Bodegas"]
        : ["Nave industrial", "Naves industriales"];
  const parque = p.titulo.match(/Tekno\s+[IVX]+/i)?.[0] ?? "Tekno";
  const frase = `${varios} ${op} en Libramiento Norponiente`;
  const precio =
    p.mostrar_precio && p.precio
      ? ` · desde $${p.precio.toLocaleString("es-MX")}${p.operacion === "renta" ? "/mes" : ""}`
      : "";
  const base = (p.seo.descripcion || p.descripcion_corta || "").trim();
  return {
    frase,
    titulo: `${frase} – ${parque}${precio}`,
    descripcion: `${uno} ${op} cerca de Querétaro, en ${parque}. ${base}`.trim(),
    variantes: [
      frase,
      `${uno} ${op} cerca de Querétaro`,
      ...(p.tipo === "terreno"
        ? ["Terreno industrial en Libramiento Norponiente"]
        : [`Nave industrial ${op}`, `Bodega industrial ${op}`]),
    ].filter((v, i, a) => a.indexOf(v) === i),
  };
}

export function seoPropiedad(p: Propiedad) {
  if (esTekno(p)) return seoTekno(p);
  const zona = zonaDe(p);
  const lugar = zona === "Otras zonas" ? p.ubicacion?.ciudad || "Querétaro" : zona;
  const corta = ZONA_BUSQUEDA[lugar] || lugar;
  const op = operacionTexto(p);
  const tipo = /^terrenos? industrial/i.test(p.titulo) ? "Terreno industrial" : TIPO_BUSQUEDA[p.tipo] || "Propiedad";
  const frase = `${tipo} ${op} en ${corta}`; // "Casa en renta en Meseta"

  // Condominio o fraccionamiento: lo que venga en "zona" que no sea la zona general.
  const partes = (p.ubicacion?.zona || "")
    .split(/[–—\-,/·]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((s) => !normalizarTexto(s).includes(normalizarTexto(corta)) && normalizarTexto(s) !== normalizarTexto(lugar));
  const condominio = partes[0] || "";

  const precio =
    p.mostrar_precio && p.precio
      ? ` · $${p.precio.toLocaleString("es-MX")}${/por m²/i.test(p.nota_precio ?? "") ? "/m²" : p.operacion === "renta" ? "/mes" : ""}`
      : "";
  const enQro = lugar === "Querétaro" ? "" : ", Querétaro";
  const titulo = `${frase}${enQro}${condominio ? ` – ${condominio}` : ""}${precio}`;

  // Variantes que también escribe la gente.
  const variantes = [frase];
  if (p.tipo === "departamento") variantes.push(`Depa ${op} en ${corta}`);
  if (corta !== lugar) variantes.push(`${tipo} ${op} en ${lugar}`);
  if (lugar !== "Querétaro") variantes.push(`${tipo} ${op} en Querétaro`);

  const base = (p.seo.descripcion || p.descripcion_corta || "").trim();
  const descripcion = `${frase} (${lugar}${condominio ? `, ${condominio}` : ""}). ${base}`.trim();

  return { frase, titulo, descripcion, variantes };
}
