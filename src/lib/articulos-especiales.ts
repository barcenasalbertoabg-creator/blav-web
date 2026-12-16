import type { Articulo } from "@/types/articulo";

/** Artículos con página propia (animados). Se listan en el blog junto con los de Sanity. */
export const ARTICULO_RENTAS_JUSTAS: Articulo = {
  slug: "rentas-justas-cdmx-queretaro",
  titulo: "CDMX le puso tope a la renta. ¿Y Querétaro?",
  categoria: "mercado",
  descripcion_corta:
    "Qué se aprobó en la Ciudad de México, qué propone la iniciativa en Querétaro y qué dice hoy la ley queretana si rentas o tienes una casa en renta.",
  imagen_portada: "/images/blog/rentas-justas-cdmx-queretaro.jpg",
  fecha: "2026-12-16",
  tiempo_lectura: 5,
  contenido: "",
  seo: {
    titulo: "Rentas justas en CDMX: ¿qué pasa en Querétaro?",
    descripcion:
      "Qué se aprobó en CDMX, qué propone la Ley Antirentazos en Querétaro y cuánto puede subir hoy tu renta según el Código Civil del Estado.",
    og_imagen: "/images/blog/rentas-justas-cdmx-queretaro.jpg",
  },
};

export const ARTICULOS_ESPECIALES: Articulo[] = [ARTICULO_RENTAS_JUSTAS];
