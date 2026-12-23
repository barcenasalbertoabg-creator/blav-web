"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  tipo: "propiedad" | "proyecto";
  slug: string;
}

// Es un enlace directo al PDF, no un fetch + blob: en iPhone y en los navegadores
// internos de Facebook e Instagram las descargas por blob no funcionan.
export default function FichaTecnicaButton({ tipo, slug }: Props) {
  const [incluirContacto, setIncluirContacto] = useState(true);
  const [preparando, setPreparando] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function alTocar(e: React.MouseEvent) {
    if (preparando) {
      e.preventDefault();
      return;
    }
    setPreparando(true);
    timer.current = setTimeout(() => setPreparando(false), 7000);
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="flex items-center gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={incluirContacto}
          onChange={(e) => setIncluirContacto(e.target.checked)}
          className="w-4 h-4 accent-gold"
        />
        <span className="font-sans text-sm text-blav-grayMid">
          Incluir datos de contacto del asesor
        </span>
      </label>

      <a
        href={`/api/ficha-tecnica/${tipo}/${slug}?contacto=${incluirContacto}`}
        onClick={alTocar}
        rel="nofollow"
        className={`btn-outline-gold inline-flex items-center gap-2 ${preparando ? "opacity-60" : ""}`}
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 2l5 5h-5V4zM8 18v-2h8v2H8zm0-4v-2h8v2H8zm0-4V8h4v2H8z" />
        </svg>
        {preparando ? "Preparando tu PDF…" : "Descargar ficha técnica (PDF)"}
      </a>

      <p className="font-sans text-xs text-blav-grayMid" aria-live="polite">
        {preparando ? "Tarda unos segundos. No cierres esta página." : ""}
      </p>
    </div>
  );
}
