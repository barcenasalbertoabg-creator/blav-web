"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Cuenta cuántas páginas del sitio se han visto en esta pestaña. Sirve para que
// "Volver" sepa si hay una página de BLAV detrás (router.back) o si el visitante
// llegó directo desde Facebook/WhatsApp, donde no hay historial al cual regresar.
export const CLAVE_NAV = "blavNavCount";

export default function NavTracker() {
  const pathname = usePathname();
  useEffect(() => {
    try {
      const n = Number(sessionStorage.getItem(CLAVE_NAV) || "0") + 1;
      sessionStorage.setItem(CLAVE_NAV, String(n));
    } catch {
      /* sessionStorage no disponible: Volver usará la ruta de respaldo */
    }
  }, [pathname]);
  return null;
}
