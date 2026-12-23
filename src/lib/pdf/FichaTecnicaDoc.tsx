import React from "react";
import fs from "fs";
import path from "path";
import { Document, Page, Text, View, Image, Svg, Path, Circle, Link, Font } from "@react-pdf/renderer";
import { filasDeFotos, type Foto, type Mapa } from "./imagenes";

// ── Tipografías del sitio ───────────────────────────────────────────────────
function fuente(archivo: string): string {
  const b = fs.readFileSync(path.join(process.cwd(), "public", "fonts", "ficha", archivo));
  return `data:font/woff;base64,${b.toString("base64")}`;
}
let listas = false;
function registrarFuentes() {
  if (listas) return;
  Font.register({
    family: "Titulo",
    fonts: [
      { src: fuente("cormorant-garamond-latin-600-normal.woff"), fontWeight: 600 },
      { src: fuente("cormorant-garamond-latin-700-normal.woff"), fontWeight: 700 },
    ],
  });
  Font.register({
    family: "Texto",
    fonts: [
      { src: fuente("dm-sans-latin-400-normal.woff"), fontWeight: 400 },
      { src: fuente("dm-sans-latin-500-normal.woff"), fontWeight: 500 },
      { src: fuente("dm-sans-latin-700-normal.woff"), fontWeight: 700 },
    ],
  });
  Font.registerHyphenationCallback((w) => [w]); // sin cortar palabras con guion
  listas = true;
}

const C = {
  tinta: "#1F1A14",
  oro: "#8B7535",
  oroClaro: "#D4BF62",
  blanco: "#FFFFFF",
  crema: "#F7F5F0",
  gris: "#6B6560",
  linea: "#E5E0D6",
};

// Tamaño carta, el que se imprime en México
const PW = 612;
const PH = 792;
const M = 34;
export const ANCHO = PW - M * 2;
export const MAPA_W = 214;
export const MAPA_H = 140;
const PIE = 74;

// ── Iconos (24×24) ──────────────────────────────────────────────────────────
const ICONOS: Record<string, string> = {
  recamara: "M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6 M3 16h18 M5 10V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3 M8 10V8.5h3V10 M13 10V8.5h3V10",
  bano: "M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M6 12V6a2 2 0 0 1 4 0 M7 19l-1 2 M17 19l1 2",
  auto: "M4 16v-4l2-5h12l2 5v4z M4 12h16 M6 16v2 M18 16v2 M7 14h1.5 M15.5 14H17",
  area: "M4 4h16v16H4z M4 9h3 M4 14h3 M9 20v-3 M14 20v-3",
  terreno: "M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5 M8 8h8v8H8z",
  niveles: "M4 20h5v-5h5v-5h5V5 M4 20V15",
  dato: "M6 4h12v16H6z M9 9h6 M9 13h6",
  pin: "M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z M12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z",
};
function iconoDe(label: string): string {
  const l = label.toLowerCase();
  if (/rec[aá]mara/.test(l)) return ICONOS.recamara;
  if (/ba[ñn]o/.test(l)) return ICONOS.bano;
  if (/estac|caj[oó]n/.test(l)) return ICONOS.auto;
  if (/terreno|lote/.test(l)) return ICONOS.terreno;
  if (/m²|superficie|const|[aá]rea/.test(l)) return ICONOS.area;
  if (/nivel|planta/.test(l)) return ICONOS.niveles;
  return ICONOS.dato;
}
const Icono = ({ d, size = 18, color = C.oro }: { d: string; size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d={d} stroke={color} strokeWidth={1.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export interface FichaTecnicaDocProps {
  titulo: string;
  subtitulo: string;
  ubicacionTexto: string;
  ubicacionDescripcion: string | null;
  etiquetaPrecio: string;
  precio: string;
  detallePrecio: string | null;
  fotos: Foto[]; // la portada va primero
  specs: Array<{ label: string; valor: string }>;
  mantenimiento: string | null;
  folio: string;
  descripcion: Array<{ texto: string; titulo: boolean }>;
  amenidades: string[];
  pageUrl: string;
  qrDataUrl: string;
  mapa: Mapa | null;
  logoBase64: string;
  albertoBase64: string | null;
  incluirContacto: boolean;
  ajuste?: number; // puntos que se le quitan a las fotos si los datos no cupieron
  alMedir?: (hojasDeDatos: number) => void;
}

const Titulito = ({ children }: { children: string }) => (
  <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
    <View style={{ width: 14, height: 1.5, backgroundColor: C.oro, marginRight: 6 }} />
    <Text style={{ fontFamily: "Titulo", fontWeight: 700, fontSize: 13.5, color: C.tinta }}>{children}</Text>
  </View>
);

const Fila = ({ fila, gap }: { fila: { alto: number; fotos: Foto[] }; gap: number }) => (
  <View style={{ flexDirection: "row", marginBottom: gap }} wrap={false}>
    {fila.fotos.map((f, i) => (
      // eslint-disable-next-line jsx-a11y/alt-text
      <Image
        key={i}
        src={{ data: f.data, format: f.format }}
        style={{ width: f.ratio * fila.alto, height: fila.alto, marginLeft: i ? gap : 0 }}
      />
    ))}
  </View>
);

function MapaVista({ mapa }: { mapa: Mapa }) {
  const r = mapa.radio;
  return (
    <View style={{ width: MAPA_W, height: MAPA_H, position: "relative", overflow: "hidden", borderRadius: 6 }}>
      {mapa.tiles.map((t, i) => (
        // eslint-disable-next-line jsx-a11y/alt-text
        <Image
          key={i}
          src={{ data: t.data, format: "png" }}
          style={{ position: "absolute", left: t.x, top: t.y, width: mapa.lado + 0.3, height: mapa.lado + 0.3 }}
        />
      ))}
      {/* Velo crema para que el mapa combine con la ficha */}
      <View style={{ position: "absolute", top: 0, left: 0, width: MAPA_W, height: MAPA_H, backgroundColor: "#EFE6CC", opacity: 0.22 }} />
      <Svg width={MAPA_W} height={MAPA_H} style={{ position: "absolute", top: 0, left: 0 }}>
        <Circle cx={MAPA_W / 2} cy={MAPA_H / 2} r={r} fill={C.oroClaro} fillOpacity={0.38} stroke={C.oro} strokeWidth={1.6} />
      </Svg>
      <View style={{ position: "absolute", right: 0, bottom: 0, backgroundColor: C.blanco, opacity: 0.9, paddingHorizontal: 4, paddingVertical: 1.5 }}>
        <Text style={{ fontSize: 5, color: C.gris }}>© OpenStreetMap contributors</Text>
      </View>
    </View>
  );
}

function FichaTecnicaDoc(p: FichaTecnicaDocProps) {
  registrarFuentes();

  // Primera página: la portada y las que hagan falta para llenar el ancho, completas.
  // Se calcula cuánto espacio ocupa el texto y lo que sobra es para las fotos, de modo
  // que los datos queden siempre en una sola hoja.
  const conMapa = !!p.mapa;
  const letrasPorLinea = conMapa || p.ubicacionDescripcion ? 74 : 126;
  const hayTexto = p.descripcion.length > 0;
  const altoTexto = hayTexto
    ? 22 + p.descripcion.reduce((n, r) => n + Math.ceil(r.texto.length / letrasPorLinea) * 12.6 + (r.titulo ? 4 : 0), 0) + (p.mantenimiento ? 18 : 0)
    : 0;
  const altoUbic = (conMapa ? MAPA_H + 4 : 0) + 22 + Math.ceil((p.ubicacionDescripcion?.length ?? 0) / 58 + 0.5) * 9.6;
  const filasSpecs = p.specs.length ? (p.specs.length <= 7 ? 1 : Math.ceil(p.specs.length / 4)) : 0;
  const altoFilaAmen = (xs: string[]) => (Math.max(...xs.map((a) => Math.ceil(a.length / 27))) * 10.4) + 4;
  let altoAmen = p.amenidades.length ? 34 : 0;
  for (let i = 0; i < p.amenidades.length; i += 4) altoAmen += altoFilaAmen(p.amenidades.slice(i, i + 4));
  const altoTitulo = 14 + 12 + Math.ceil(p.titulo.length / 36) * 25 + 15;
  const ocupado =
    (p.incluirContacto ? 62 + PIE : 36 + 26) + 12 + Math.max(altoTitulo, 74) + (filasSpecs ? 20 + filasSpecs * 50 : 0) + 14 + Math.max(altoTexto, altoUbic) + altoAmen;
  const MAX_HERO = Math.max(130, Math.min(285, PH - ocupado - 14 - (p.ajuste ?? 0)));
  const gapHero = 3;
  // Hasta cuatro fotos: más se verían como tiritas.
  const altoCon = (n: number) => (PW - gapHero * (n - 1)) / p.fotos.slice(0, n).reduce((t, f) => t + f.ratio, 0);
  let nHero = Math.min(1, p.fotos.length);
  while (nHero > 0 && nHero < Math.min(4, p.fotos.length) && altoCon(nHero) > MAX_HERO) nHero++;
  const enHero = p.fotos.slice(0, nHero);
  const altoLleno = nHero ? altoCon(nHero) : 0;
  const altoHero = Math.min(altoLleno, MAX_HERO);
  const resto = p.fotos.slice(enHero.length);
  const filas = filasDeFotos(resto, ANCHO, 172, 6);

  const colMapa = p.mapa || p.ubicacionDescripcion;
  const pie = (
    <View
      fixed
      style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: p.incluirContacto ? PIE : 26, backgroundColor: p.incluirContacto ? C.tinta : C.blanco }}
    >
      {p.incluirContacto ? (
        <>
          <View style={{ height: 2.5, backgroundColor: C.oroClaro }} />
          <View style={{ flex: 1, flexDirection: "row", alignItems: "center", paddingHorizontal: M }}>
            {p.albertoBase64 && (
              // eslint-disable-next-line jsx-a11y/alt-text
              <Image src={p.albertoBase64} style={{ width: 52, height: 52, borderRadius: 26, objectFit: "cover", border: `1.5pt solid ${C.oroClaro}`, marginRight: 12 }} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: "Titulo", fontWeight: 700, fontSize: 15, color: C.blanco }}>Alberto Bárcenas</Text>
              <Text style={{ fontSize: 7.5, color: C.oroClaro, marginTop: 1 }}>BLAV Bienes Raíces</Text>
              <Text style={{ fontSize: 7.5, color: "#CFC8BC", marginTop: 3 }}>abarcenas@blav.com.mx   ·   blav.com.mx</Text>
            </View>
            <View style={{ alignItems: "flex-end", marginRight: 16 }}>
              <Text style={{ fontSize: 7.5, color: "#CFC8BC", marginBottom: 2 }}>Agenda tu visita por WhatsApp</Text>
              <Link src="https://wa.me/524428160850" style={{ textDecoration: "none" }}>
                <Text style={{ fontWeight: 700, fontSize: 16, color: C.oroClaro }}>442 816 0850</Text>
              </Link>
            </View>
            <Link src={p.pageUrl}>
              <View style={{ backgroundColor: C.blanco, padding: 3, borderRadius: 4 }}>
                {/* eslint-disable-next-line jsx-a11y/alt-text */}
                <Image src={p.qrDataUrl} style={{ width: 46, height: 46 }} />
              </View>
            </Link>
          </View>
        </>
      ) : (
        <View style={{ marginHorizontal: M, borderTop: `0.75pt solid ${C.linea}`, paddingTop: 6 }}>
          <Text style={{ fontSize: 6.5, color: C.gris }}>Información sujeta a cambio y disponibilidad.</Text>
        </View>
      )}
    </View>
  );

  const pagina = { fontFamily: "Texto", fontSize: 9, color: C.tinta, backgroundColor: C.blanco, paddingBottom: p.incluirContacto ? PIE + 14 : 34 } as const;

  return (
    <Document title={p.titulo} author={p.incluirContacto ? "BLAV Bienes Raíces" : undefined} language="es-MX">
      <Page size={[PW, PH]} style={pagina}>
        {/* Encabezado */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: M, height: p.incluirContacto ? 62 : 36 }}>
          {p.incluirContacto ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image src={p.logoBase64} style={{ width: 112 }} />
          ) : (
            <Text style={{ fontFamily: "Titulo", fontWeight: 600, fontSize: 13, color: C.oro }}>Ficha técnica</Text>
          )}
          <View style={{ alignItems: "flex-end" }}>
            {p.incluirContacto && <Text style={{ fontFamily: "Titulo", fontWeight: 600, fontSize: 13, color: C.oro }}>Ficha técnica</Text>}
            <Text style={{ fontSize: 7, color: C.gris, marginTop: 1 }}>Folio {p.folio}</Text>
            <Text
              fixed
              style={{ fontSize: 1, color: C.blanco }}
              render={({ subPageTotalPages }) => {
                if (subPageTotalPages) p.alMedir?.(subPageTotalPages);
                return "";
              }}
            />
          </View>
        </View>

        {/* Fotos principales, completas */}
        {enHero.length > 0 && (
          <View style={{ flexDirection: "row", justifyContent: "center", height: altoHero, backgroundColor: C.crema }}>
            {enHero.map((f, i) => (
              // eslint-disable-next-line jsx-a11y/alt-text
              <Image key={i} src={{ data: f.data, format: f.format }} style={{ width: f.ratio * altoHero, height: altoHero, marginLeft: i ? gapHero : 0 }} />
            ))}
          </View>
        )}

        {/* Título y precio */}
        <View style={{ flexDirection: "row", paddingHorizontal: M, marginTop: 14, alignItems: "flex-start" }}>
          <View style={{ flex: 1, paddingRight: 18 }}>
            <Text style={{ fontWeight: 700, fontSize: 7.5, color: C.oro, letterSpacing: 1.4 }}>{p.subtitulo}</Text>
            <Text style={{ fontFamily: "Titulo", fontWeight: 700, fontSize: p.titulo.length > 60 ? 19 : 23, lineHeight: 1.08, marginTop: 3 }}>{p.titulo}</Text>
            {p.ubicacionTexto ? (
              <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
                <Icono d={ICONOS.pin} size={10} />
                <Text style={{ fontSize: 8.5, color: C.gris, marginLeft: 3 }}>{p.ubicacionTexto}</Text>
              </View>
            ) : null}
          </View>
          <View style={{ width: 184, backgroundColor: C.tinta, borderRadius: 6, paddingVertical: 10, paddingHorizontal: 14 }}>
            <Text style={{ fontSize: 7, color: "#CFC8BC", letterSpacing: 1 }}>{p.etiquetaPrecio}</Text>
            <Text style={{ fontWeight: 700, fontSize: p.precio.length > 16 ? 13 : 20, color: C.oroClaro, marginTop: 1 }}>{p.precio}</Text>
            {p.detallePrecio ? <Text style={{ fontSize: 6.8, color: "#CFC8BC", marginTop: 2, lineHeight: 1.3 }}>{p.detallePrecio}</Text> : null}
          </View>
        </View>

        {/* Características */}
        {p.specs.length > 0 && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: M, marginTop: 12, backgroundColor: C.crema, borderRadius: 6, paddingVertical: 4 }}>
            {p.specs.map(({ label, valor }) => {
              const porFila = p.specs.length <= 7 ? p.specs.length : 4;
              return (
                <View key={label} style={{ width: `${100 / porFila}%`, alignItems: "center", paddingVertical: 6, paddingHorizontal: 3 }}>
                  <Icono d={iconoDe(label)} />
                  <Text style={{ fontWeight: 700, fontSize: valor.length > 12 ? 8 : 11.5, marginTop: 3, textAlign: "center" }}>{valor}</Text>
                  <Text style={{ fontSize: 6.5, color: C.gris, marginTop: 1, textAlign: "center" }}>{label}</Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Descripción y mapa */}
        <View style={{ flexDirection: "row", paddingHorizontal: M, marginTop: 14 }}>
          <View style={{ flex: 1, paddingRight: colMapa ? 18 : 0 }}>
            {hayTexto ? (
              <>
                <Titulito>Sobre la propiedad</Titulito>
                {p.descripcion.map((d, i) => (
                  <Text
                    key={i}
                    style={{ fontSize: 8.4, lineHeight: 1.5, color: d.titulo ? C.tinta : "#4A443D", fontWeight: d.titulo ? 700 : 400, marginTop: d.titulo && i ? 4 : 0 }}
                  >
                    {d.texto}
                  </Text>
                ))}
              </>
            ) : null}
            {p.mantenimiento ? (
              <Text style={{ fontSize: 8, marginTop: 6 }}>
                <Text style={{ fontWeight: 700 }}>Mantenimiento: </Text>
                {p.mantenimiento}
              </Text>
            ) : null}
          </View>
          {colMapa ? (
            <View style={{ width: MAPA_W }}>
              <Titulito>Ubicación</Titulito>
              {p.mapa && <MapaVista mapa={p.mapa} />}
              <Text style={{ fontSize: 7, color: C.gris, marginTop: 4, lineHeight: 1.35 }}>
                {[p.ubicacionDescripcion, p.mapa ? "Ubicación aproximada." : null].filter(Boolean).join(" ")}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Amenidades */}
        {p.amenidades.length > 0 && (
          <View style={{ paddingHorizontal: M, marginTop: 12 }} wrap={false}>
            <Titulito>Amenidades</Titulito>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {p.amenidades.map((a, i) => (
                <View key={i} style={{ width: "25%", flexDirection: "row", alignItems: "flex-start", paddingRight: 6, marginBottom: 4 }}>
                  <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: C.oroClaro, marginTop: 3.2, marginRight: 5 }} />
                  <Text style={{ flex: 1, fontSize: 7.6, color: "#4A443D" }}>{a}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
        {pie}
      </Page>

      {filas.length > 0 && (
        <Page size={[PW, PH]} style={{ ...pagina, paddingHorizontal: M, paddingTop: 26 }}>
          <View fixed style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", borderBottom: `0.75pt solid ${C.linea}`, paddingBottom: 7, marginBottom: 12 }}>
            <Text style={{ fontFamily: "Titulo", fontWeight: 700, fontSize: 18 }}>Galería</Text>
            <Text style={{ fontSize: 7.5, color: C.gris }}>{p.titulo}</Text>
          </View>
          {filas.map((f, i) => (
            <Fila key={i} fila={f} gap={6} />
          ))}
          {pie}
        </Page>
      )}
    </Document>
  );
}

export default FichaTecnicaDoc;

export function createFichaTecnicaElement(props: FichaTecnicaDocProps) {
  return React.createElement(FichaTecnicaDoc, props);
}
