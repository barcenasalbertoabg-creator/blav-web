"use client";

import type { CSSProperties } from "react";
import { useEnTemporada } from "@/lib/temporada";

type Props = {
  className?: string;
  style?: CSSProperties;
  /** Inclinación en grados (negativo = hacia la izquierda). */
  inclinacion?: number;
};

// Gorrito navideño en SVG. Se coloca con position absolute dentro de un contenedor relative.
// Solo se muestra en temporada (1 dic – 6 ene).
export default function SantaHat({ className = "", style, inclinacion = -12 }: Props) {
  const activo = useEnTemporada();
  if (!activo) return null;

  return (
    <svg
      viewBox="0 0 100 90"
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none absolute z-10 h-auto select-none drop-shadow-sm ${className}`}
      style={{ transform: `rotate(${inclinacion}deg)`, ...style }}
    >
      {/* Cono rojo que cae hacia la derecha */}
      <path
        d="M14 70 C 18 44, 34 16, 60 11 C 76 8, 88 16, 91 30 C 84 25, 76 25, 70 30 C 78 42, 84 56, 86 70 Z"
        fill="#C8102E"
      />
      {/* Sombra lateral para dar volumen */}
      <path d="M70 30 C 78 42, 84 56, 86 70 L 74 70 C 74 56, 72 42, 70 30 Z" fill="#9E0B23" />
      {/* Borde blanco */}
      <rect x="6" y="62" width="88" height="19" rx="9.5" fill="#FFFFFF" />
      <rect x="6" y="62" width="88" height="19" rx="9.5" fill="none" stroke="#E6E9EE" strokeWidth="1.5" />
      {/* Pompón */}
      <circle cx="91" cy="31" r="9" fill="#FFFFFF" stroke="#E6E9EE" strokeWidth="1.5" />
    </svg>
  );
}
