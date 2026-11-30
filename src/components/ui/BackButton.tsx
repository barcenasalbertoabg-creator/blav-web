"use client";

import { useRouter } from "next/navigation";
import { paginasVistas } from "@/components/layout/NavTracker";

type Props = { fallback: string; label?: string };

export default function BackButton({ fallback, label = "Volver" }: Props) {
  const router = useRouter();

  const volver = () => {
    // Hay una página de BLAV detrás → regresar a ella (conserva scroll y filtros de URL).
    if (paginasVistas() > 1) router.back();
    // Llegó directo (link compartido, navegador de Facebook/WhatsApp) → ir al catálogo.
    else router.push(fallback);
  };

  return (
    <button
      type="button"
      onClick={volver}
      className="inline-flex items-center gap-2 py-2 pr-3 font-sans text-xs tracking-[0.2em] uppercase text-white/80 hover:text-gold transition-colors"
      aria-label={label}
    >
      <span aria-hidden className="text-base leading-none">←</span>
      {label}
    </button>
  );
}
