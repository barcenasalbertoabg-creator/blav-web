// Descarga en paralelo de fotos y mapa para la ficha en PDF.
// Todo falla en silencio: si una foto o el mapa no bajan, la ficha sale sin ellos.

export interface Foto {
  data: Buffer;
  format: "jpg";
  ratio: number; // ancho / alto real, para mostrar la foto completa sin recortarla
}

/** Lee ancho y alto de un JPEG recorriendo sus marcadores hasta el SOF. */
export function ratioJpeg(b: Buffer): number | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1];
    if (m === 0xff) {
      i++;
      continue;
    }
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      const h = b.readUInt16BE(i + 5);
      const w = b.readUInt16BE(i + 7);
      return h > 0 && w > 0 ? w / h : null;
    }
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}

async function bajar(url: string, ms: number, init: RequestInit = {}): Promise<Buffer | null> {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(url, { ...init, signal: c.signal });
    if (!r.ok) return null;
    return Buffer.from(await r.arrayBuffer());
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

export async function bajarFoto(url: string, ancho: number): Promise<Foto | null> {
  if (!url) return null;
  const u = url.includes("cdn.sanity.io")
    ? `${url}${url.includes("?") ? "&" : "?"}w=${ancho}&fit=max&fm=jpg&q=72`
    : url;
  const data = await bajar(u, 9000, { cache: "no-store" });
  if (!data) return null;
  const ratio = ratioJpeg(data);
  return ratio ? { data, format: "jpg", ratio } : null;
}

// ── Mapa ────────────────────────────────────────────────────────────────────
// Mosaicos de OpenStreetMap acomodados dentro del PDF. Igual que en el mapa del
// sitio, se marca un círculo aproximado y nunca el punto exacto del inmueble.

const ZOOM = 15;
export const RADIO_MAPA_M = 350;

export interface Mapa {
  tiles: Array<{ data: Buffer; x: number; y: number }>;
  lado: number; // lado de cada mosaico en puntos del PDF
  radio: number; // radio del círculo en puntos del PDF
}

export async function armarMapa(lat: number, lng: number, w: number, h: number, lado = 150): Promise<Mapa | null> {
  const n = 2 ** ZOOM;
  const rad = (lat * Math.PI) / 180;
  const cx = ((lng + 180) / 360) * n;
  const cy = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n;
  const x0 = cx - w / 2 / lado;
  const y0 = cy - h / 2 / lado;
  const pedidos: Array<{ tx: number; ty: number }> = [];
  for (let tx = Math.floor(x0); tx < x0 + w / lado; tx++)
    for (let ty = Math.floor(y0); ty < y0 + h / lado; ty++) pedidos.push({ tx, ty });

  const tiles = await Promise.all(
    pedidos.map(async ({ tx, ty }) => {
      const data = await bajar(`https://tile.openstreetmap.org/${ZOOM}/${tx}/${ty}.png`, 5000, {
        headers: { "User-Agent": "blav.com.mx ficha tecnica (abarcenas@blav.com.mx)", Referer: "https://blav.com.mx/" },
        // Los mosaicos casi no cambian: se guardan 30 días para no volver a pedirlos.
        next: { revalidate: 60 * 60 * 24 * 30 },
      } as RequestInit);
      return data ? { data, x: (tx - x0) * lado, y: (ty - y0) * lado } : null;
    }),
  );
  // Con un hueco el mapa se ve roto: mejor no ponerlo.
  if (tiles.some((t) => !t)) return null;
  const metrosPorMosaico = (40075016.686 * Math.cos(rad)) / n;
  return { tiles: tiles as Mapa["tiles"], lado, radio: (RADIO_MAPA_M / metrosPorMosaico) * lado };
}

// ── Acomodo de fotos ────────────────────────────────────────────────────────
/**
 * Reparte las fotos en filas del mismo ancho, respetando el orden y sin recortar
 * ninguna: cada fila toma la altura que hace que sus fotos llenen el ancho.
 */
export function filasDeFotos<T extends { ratio: number }>(
  fotos: T[],
  ancho: number,
  altoIdeal: number,
  gap: number,
): Array<{ alto: number; fotos: T[] }> {
  const filas: Array<{ alto: number; fotos: T[] }> = [];
  let fila: T[] = [];
  const alto = (f: T[]) => (ancho - gap * (f.length - 1)) / f.reduce((s, x) => s + x.ratio, 0);
  for (const f of fotos) {
    const con = [...fila, f];
    // ¿Queda mejor cerrar la fila antes de esta foto?
    if (fila.length && Math.abs(alto(fila) - altoIdeal) < Math.abs(alto(con) - altoIdeal)) {
      filas.push({ alto: alto(fila), fotos: fila });
      fila = [f];
    } else fila = con;
  }
  // Una última fila casi vacía se ve mal: si cabe, se suma a la anterior.
  const previa = filas[filas.length - 1];
  if (fila.length && previa && alto(fila) > altoIdeal * 1.9 && alto([...previa.fotos, ...fila]) > altoIdeal * 0.62) {
    const juntas = [...previa.fotos, ...fila];
    filas[filas.length - 1] = { alto: alto(juntas), fotos: juntas };
    fila = [];
  }
  if (fila.length) filas.push({ alto: Math.min(alto(fila), altoIdeal * 1.15), fotos: fila });
  return filas;
}
