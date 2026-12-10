"use client";

import { usePathname, useRouter } from "next/navigation";
import { paginasVistas } from "@/components/layout/NavTracker";

// Botón "Volver" para las secciones principales (blog, propiedades, proyectos, etc.).
// Las páginas de detalle (/blog/x, /propiedades/x) ya traen su propio botón.
export default function SectionBack() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const partes = pathname.split("/").filter(Boolean);
  if (partes.length !== 1 || partes[0] === "studio") return null;

  const volver = () => {
    if (paginasVistas() > 1) router.back();
    else router.push("/");
  };

  return (
    <div className="absolute top-16 md:top-20 left-0 right-0 z-40 pointer-events-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3">
        <button
          type="button"
          onClick={volver}
          aria-label="Volver"
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 font-sans text-xs tracking-[0.2em] uppercase text-blav-black shadow-md hover:bg-gold hover:text-white transition-colors"
        >
          <span aria-hidden className="text-base leading-none">←</span>
          Volver
        </button>
      </div>
    </div>
  );
}
