"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Cuenta las páginas de BLAV vistas desde que se cargó el sitio en esta pestaña
// (vive en memoria: se reinicia al entrar desde un link externo). Así "Volver"
// sabe si hay una página de BLAV detrás (router.back) o si el visitante llegó
// directo desde Facebook/WhatsApp, donde no hay a dónde regresar.
let vistas = 0;
export const paginasVistas = () => vistas;

export default function NavTracker() {
  const pathname = usePathname();
  useEffect(() => {
    vistas += 1;
  }, [pathname]);
  return null;
}
