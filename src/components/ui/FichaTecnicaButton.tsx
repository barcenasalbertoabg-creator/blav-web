"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface Props {
  tipo: "propiedad" | "proyecto";
  slug: string;
  titulo: string;
  /** "hero": botón blanco sobre la foto principal. "lateral": botón dorado de la columna. */
  variante?: "hero" | "lateral";
}

const IconoPdf = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
    <path d="M12 16l-5-5h3V4h4v7h3l-5 5zM5 18h14v2H5z" />
  </svg>
);

const opcion =
  "w-full flex items-center gap-4 border border-blav-gray px-4 py-4 text-left hover:border-gold transition-colors disabled:opacity-60";

/**
 * Botón de la ficha en PDF. Abre un panel con las formas de llevársela:
 * compartir el archivo (menú del celular), mandar el enlace por WhatsApp o guardarlo.
 * El PDF se prepara al abrir el panel: en iPhone, compartir solo funciona si el
 * archivo ya está listo en el momento de tocar el botón.
 */
export default function FichaTecnicaButton({ tipo, slug, titulo, variante = "lateral" }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [conDatos, setConDatos] = useState(true);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [puedeCompartir, setPuedeCompartir] = useState(false);
  const [aviso, setAviso] = useState("");
  const cerrarRef = useRef<HTMLButtonElement>(null);

  const url = `/api/ficha-tecnica/${tipo}/${slug}?contacto=${conDatos}`;
  const enlace = `https://blav.com.mx/ficha/${tipo === "proyecto" ? "proyecto/" : ""}${slug}${conDatos ? "" : "?contacto=false"}`;
  const nombre = `${conDatos ? "Ficha-BLAV" : "Ficha"}-${slug}.pdf`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(`Te comparto la ficha de ${titulo}: ${enlace}`)}`;

  useEffect(() => {
    try {
      const prueba = new File(["x"], "x.pdf", { type: "application/pdf" });
      setPuedeCompartir(!!navigator.canShare?.({ files: [prueba] }));
    } catch {
      setPuedeCompartir(false);
    }
  }, []);

  useEffect(() => {
    if (!abierto || !puedeCompartir) return;
    const c = new AbortController();
    setArchivo(null);
    fetch(url, { signal: c.signal })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => setArchivo(new File([b], nombre, { type: "application/pdf" })))
      .catch(() => {
        if (!c.signal.aborted) setPuedeCompartir(false);
      });
    return () => c.abort();
  }, [abierto, puedeCompartir, url, nombre]);

  const cerrar = useCallback(() => {
    setAbierto(false);
    setAviso("");
  }, []);

  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", alTeclear);
    cerrarRef.current?.focus();
    return () => {
      document.body.style.overflow = antes;
      document.removeEventListener("keydown", alTeclear);
    };
  }, [abierto, cerrar]);

  async function compartir() {
    if (!archivo) return;
    try {
      await navigator.share({ files: [archivo], title: titulo });
      cerrar();
    } catch (e) {
      // Cerrar el menú del celular sin elegir nada no es un error.
      if ((e as Error).name !== "AbortError") setAviso("No se pudo compartir. Usa el enlace por WhatsApp o guárdala.");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className={variante === "hero" ? "btn-outline-white" : "btn-outline-gold w-full justify-center"}
      >
        <IconoPdf />
        Descargar ficha
      </button>

      {abierto &&
        createPortal(
          <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label="Descargar o compartir la ficha">
            <div className="absolute inset-0 bg-black/60" onClick={cerrar} />
            <div className="relative w-full sm:max-w-md bg-white px-5 pt-5 pb-8 sm:pb-6 rounded-t-2xl sm:rounded-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4 mb-1">
                <p className="font-display text-2xl font-semibold text-blav-black">Ficha en PDF</p>
                <button ref={cerrarRef} type="button" onClick={cerrar} aria-label="Cerrar" className="w-10 h-10 -mt-1 -mr-2 text-2xl leading-none text-blav-grayMid">
                  ×
                </button>
              </div>
              <p className="font-sans text-sm text-blav-grayMid mb-4">{titulo}</p>

              <div className="flex flex-col gap-3">
                {puedeCompartir && (
                  <button type="button" onClick={compartir} disabled={!archivo} className={opcion}>
                    <span className="text-2xl" aria-hidden="true">📤</span>
                    <span>
                      <span className="block font-sans text-base font-medium text-blav-black">{archivo ? "Enviar el PDF" : "Preparando el PDF…"}</span>
                      <span className="block font-sans text-xs text-blav-grayMid">{archivo ? "WhatsApp, correo, guardar en Archivos y más" : "Tarda unos segundos"}</span>
                    </span>
                  </button>
                )}
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className={opcion}>
                  <span className="text-2xl" aria-hidden="true">💬</span>
                  <span>
                    <span className="block font-sans text-base font-medium text-blav-black">Mandar el enlace por WhatsApp</span>
                    <span className="block font-sans text-xs text-blav-grayMid">Quien lo reciba abre la ficha con un toque</span>
                  </span>
                </a>
                <a href={url} rel="nofollow" onClick={() => setAviso("Preparando tu PDF… tarda unos segundos. No cierres la página.")} className={opcion}>
                  <span className="text-2xl" aria-hidden="true">⬇️</span>
                  <span>
                    <span className="block font-sans text-base font-medium text-blav-black">Guardar en este dispositivo</span>
                    <span className="block font-sans text-xs text-blav-grayMid">Se queda en tus descargas</span>
                  </span>
                </a>
              </div>

              <label className="flex items-center gap-3 cursor-pointer select-none mt-5">
                <input type="checkbox" checked={conDatos} onChange={(e) => setConDatos(e.target.checked)} className="w-5 h-5 accent-gold" />
                <span className="font-sans text-sm text-blav-grayMid">Incluir datos de contacto del asesor</span>
              </label>
              <p className="font-sans text-xs text-blav-grayMid mt-3 min-h-[1rem]" aria-live="polite">{aviso}</p>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
