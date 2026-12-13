"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { Propiedad } from "@/types/propiedad";
import { TIPO_LABEL } from "@/types/propiedad";
import PropiedadCard from "@/components/propiedades/PropiedadCard";
import AnimatedSection from "@/components/ui/AnimatedSection";
import { zonaDe, normalizarTexto } from "@/lib/zonas";

// El mapa usa Leaflet, que necesita `window`: se carga solo en el navegador.
const MapaPropiedades = dynamic(() => import("@/components/propiedades/MapaPropiedades"), {
  ssr: false,
  loading: () => <div className="h-full min-h-[360px] bg-blav-gray animate-pulse" />,
});

interface Props {
  propiedades: Propiedad[]; // solo disponibles y apartadas (las cerradas viven en /propiedades/cerradas)
  tipos: string[];
}

const CATEGORIA_TIPOS: Record<string, string[]> = {
  residencial: ["casa", "departamento"],
  comercial: ["local", "oficina"],
  industrial: ["bodega"],
};

// Rangos de precio separados por operación: una renta y una venta no se
// comparan en la misma escala.
const RANGOS: Record<string, Array<{ label: string; min: number; max: number }>> = {
  renta: [
    { label: "Hasta $10,000", min: 0, max: 10000 },
    { label: "$10,000 – $15,000", min: 10000, max: 15000 },
    { label: "Más de $15,000", min: 15000, max: Infinity },
  ],
  venta: [
    { label: "Hasta $2 millones", min: 0, max: 2_000_000 },
    { label: "$2 – $3.5 millones", min: 2_000_000, max: 3_500_000 },
    { label: "Más de $3.5 millones", min: 3_500_000, max: Infinity },
  ],
};

const OPERACIONES = [
  { valor: "Todos", label: "Todas" },
  { valor: "venta", label: "Comprar" },
  { valor: "renta", label: "Rentar" },
  { valor: "preventa", label: "Preventa" },
];

const selectCls =
  "font-sans text-sm border border-blav-black/20 px-3 py-2.5 bg-white focus:outline-none focus:border-gold w-full";

export default function PropiedadesClient({ propiedades, tipos }: Props) {
  // Los filtros de la URL (?operacion=renta, ?categoria=comercial) se leen
  // después de cargar: así el servidor entrega el catálogo completo en el HTML
  // y Google puede leer y seguir todas las propiedades.
  const [categoriaParam, setCategoriaParam] = useState<string | null>(null);
  const [activeTipo, setActiveTipo] = useState("Todos");
  const [activeOp, setActiveOp] = useState("Todos");

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const op = sp.get("operacion");
    if (op && OPERACIONES.some((o) => o.valor === op)) setActiveOp(op);
    setCategoriaParam(sp.get("categoria"));
  }, []);
  const [zona, setZona] = useState("Todas");
  const [texto, setTexto] = useState("");
  const [rango, setRango] = useState("");
  const [recamaras, setRecamaras] = useState(0);
  const [mapaMovil, setMapaMovil] = useState(false);

  // Filtros "de base"; el menú de zonas se calcula sobre este resultado para
  // mostrar solo zonas que tienen algo que ver con lo que se está buscando.
  const base = useMemo(() => {
    const q = normalizarTexto(texto.trim());
    const rangos = activeOp === "venta" || activeOp === "renta" ? RANGOS[activeOp] : [];
    const r = rangos.find((x) => x.label === rango);
    return propiedades.filter((p) => {
      const tipoOk =
        activeTipo === "Todos"
          ? categoriaParam
            ? (CATEGORIA_TIPOS[categoriaParam]?.includes(p.tipo) ?? true)
            : true
          : p.tipo === activeTipo;
      const opOk = activeOp === "Todos" || p.operacion === activeOp;
      const textoOk =
        !q ||
        normalizarTexto(
          [p.titulo, p.descripcion_corta, p.ubicacion?.zona, p.ubicacion?.ciudad, zonaDe(p), TIPO_LABEL[p.tipo]]
            .filter(Boolean)
            .join(" "),
        ).includes(q);
      const precioOk = !r || (p.precio != null && p.precio >= r.min && p.precio < r.max);
      const recOk = !recamaras || (p.recamaras ?? 0) >= recamaras;
      return tipoOk && opOk && textoOk && precioOk && recOk;
    });
  }, [propiedades, activeTipo, activeOp, categoriaParam, texto, rango, recamaras]);

  const zonas = useMemo(() => {
    const conteo = new Map<string, number>();
    base.forEach((p) => conteo.set(zonaDe(p), (conteo.get(zonaDe(p)) ?? 0) + 1));
    return Array.from(conteo.entries()).sort((a, b) => b[1] - a[1]);
  }, [base]);

  const zonaActiva = zona !== "Todas" && zonas.some(([z]) => z === zona) ? zona : "Todas";
  const filtered = zonaActiva === "Todas" ? base : base.filter((p) => zonaDe(p) === zonaActiva);
  const hayFiltros = !!texto || !!rango || !!recamaras || zonaActiva !== "Todas" || activeTipo !== "Todos";

  function limpiar() {
    setTexto("");
    setRango("");
    setRecamaras(0);
    setZona("Todas");
    setActiveTipo("Todos");
  }

  return (
    <>
      {/* 1. Operación: lo primero que decide quien busca */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex border border-blav-black/20 bg-white">
          {OPERACIONES.map((o) => (
            <button
              key={o.valor}
              onClick={() => {
                setActiveOp(o.valor);
                setRango("");
              }}
              className={`font-sans text-xs sm:text-sm tracking-widest uppercase px-4 sm:px-7 py-3 transition-colors ${
                activeOp === o.valor ? "bg-blav-black text-white" : "text-blav-grayMid hover:text-blav-black"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Búsqueda + filtros en una sola fila */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-4">
        <div className="col-span-2 md:col-span-2">
          <label htmlFor="buscar-propiedad" className="sr-only">Buscar propiedad</label>
          <input
            id="buscar-propiedad"
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Zona, fraccionamiento o tipo"
            className={selectCls}
          />
        </div>
        <select aria-label="Tipo de propiedad" value={activeTipo} onChange={(e) => setActiveTipo(e.target.value)} className={selectCls}>
          <option value="Todos">Tipo: todos</option>
          {tipos.map((t) => (
            <option key={t} value={t}>{TIPO_LABEL[t as keyof typeof TIPO_LABEL] ?? t}</option>
          ))}
        </select>
        <select aria-label="Zona" value={zonaActiva} onChange={(e) => setZona(e.target.value)} className={selectCls}>
          <option value="Todas">Zona: todas ({base.length})</option>
          {zonas.map(([z, n]) => (
            <option key={z} value={z}>{z} ({n})</option>
          ))}
        </select>
        <select
          aria-label="Rango de precio"
          value={rango}
          onChange={(e) => setRango(e.target.value)}
          disabled={!(activeOp === "venta" || activeOp === "renta")}
          title={activeOp === "venta" || activeOp === "renta" ? "" : "Elige Comprar o Rentar para filtrar por precio"}
          className={`${selectCls} disabled:opacity-50`}
        >
          <option value="">Precio: cualquiera</option>
          {(activeOp === "venta" || activeOp === "renta" ? RANGOS[activeOp] : []).map((r) => (
            <option key={r.label} value={r.label}>{r.label}</option>
          ))}
        </select>
        <select aria-label="Recámaras" value={recamaras} onChange={(e) => setRecamaras(Number(e.target.value))} className={selectCls}>
          <option value={0}>Recámaras: cualquiera</option>
          <option value={1}>1 o más</option>
          <option value={2}>2 o más</option>
          <option value={3}>3 o más</option>
          <option value={4}>4 o más</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <p className="font-sans text-sm text-blav-grayMid">
          {filtered.length} {filtered.length === 1 ? "propiedad disponible" : "propiedades disponibles"}
          {hayFiltros && (
            <button onClick={limpiar} className="ml-3 underline hover:text-blav-black">Limpiar filtros</button>
          )}
        </p>
        {/* En celular el mapa se abre con un botón para no empujar las casas hacia abajo */}
        <button
          onClick={() => setMapaMovil((v) => !v)}
          className="lg:hidden font-sans text-xs tracking-widest uppercase px-4 py-2 border border-gold text-gold"
        >
          {mapaMovil ? "Ver lista" : "Ver mapa"}
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="font-sans text-blav-grayMid text-center py-16">
          No hay propiedades con estos filtros.{" "}
          <button onClick={limpiar} className="underline">Ver todas</button>
        </p>
      ) : (
        <div className="lg:grid lg:grid-cols-5 lg:gap-8">
          {/* Lista */}
          <div className={`lg:col-span-3 ${mapaMovil ? "hidden lg:block" : ""}`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {filtered.map((p, i) => (
                <AnimatedSection key={p.slug} delay={Math.min(i, 6) * 0.05}>
                  <PropiedadCard propiedad={p} />
                </AnimatedSection>
              ))}
            </div>
          </div>
          {/* Mapa: siempre visible al lado en computadora, fijo al hacer scroll */}
          <div className={`lg:col-span-2 ${mapaMovil ? "" : "hidden lg:block"}`}>
            <div className="lg:sticky lg:top-24">
              <MapaPropiedades propiedades={filtered} alto="h-[70vh] lg:h-[calc(100vh-8rem)]" />
            </div>
          </div>
        </div>
      )}

      <p className="font-sans text-xs text-blav-grayMid text-center mt-12">
        ¿Quieres ver propiedades que ya vendimos o rentamos?{" "}
        <Link href="/propiedades/cerradas" className="underline hover:text-gold">Operaciones cerradas</Link>
      </p>
    </>
  );
}
