import type { Propiedad, TipoPropiedad, OperacionPropiedad } from "@/types/propiedad";
import { zonaDe } from "@/lib/zonas";

// Páginas de búsqueda: cada una responde a una búsqueda real en Google
// ("casa en renta meseta", "casas en venta querétaro"...). Se arman solas con
// las propiedades disponibles de Sanity que cumplen el filtro.
export interface Landing {
  slug: string;
  h1: string;
  titulo: string; // <title> (la plantilla agrega "| BLAV Bienes Raíces")
  descripcion: string; // meta description
  intro: string[];
  zona?: string; // nombre de zona según zonaDe()
  operaciones: OperacionPropiedad[];
  tipos: TipoPropiedad[];
  palabras: string[]; // búsquedas que cubre (se muestran como texto de apoyo)
  whatsapp: string;
  faq?: Array<{ p: string; r: string }>;
}

// Preguntas que sí hace la gente en Google ("meseta querétaro ubicación",
// "meseta altta homes payunia", "tibet"...). Solo datos que BLAV ya maneja.
const FAQ_MESETA = [
  {
    p: "¿Dónde está Ciudad Meseta?",
    r: "Ciudad Meseta está frente a Sonterra, a minutos de Querétaro. La vida diaria (trabajo, escuelas y plazas) se hace en Querétaro.",
  },
  {
    p: "¿Qué fraccionamientos y condominios hay en Meseta?",
    r: "Entre los que maneja BLAV: Meseta de Altta Homes, Payunia, Piamonte, Tíbet, Varella y Privalto. En cada ficha verás el condominio exacto, sus amenidades y fotos reales.",
  },
];

const RESIDENCIAL: TipoPropiedad[] = ["casa", "departamento"];
const COMERCIAL: TipoPropiedad[] = ["local", "oficina", "bodega"];

export const LANDINGS: Landing[] = [
  {
    slug: "casas-en-renta-ciudad-meseta",
    h1: "Casas en renta en Meseta",
    titulo: "Casas en renta en Meseta (Ciudad Meseta), Querétaro",
    descripcion:
      "Casas y departamentos en renta en Meseta: Ciudad Meseta (Meseta de Altta Homes, Payunia, Piamonte, Privalto). Fotos, precio y requisitos. Agenda tu visita con BLAV.",
    intro: [
      "Si buscas casa en renta en Meseta, aquí están las que BLAV tiene disponibles hoy en Ciudad Meseta, frente a Sonterra: fraccionamientos con acceso controlado y amenidades, a minutos de Querétaro.",
      "Cada ficha trae fotos reales, precio, distribución y requisitos. Escríbenos y te decimos qué casa se ajusta a tu presupuesto y cuándo la puedes visitar.",
    ],
    zona: "Ciudad Meseta",
    operaciones: ["renta"],
    tipos: RESIDENCIAL,
    palabras: [
      "casa en renta Meseta",
      "casa en renta en Meseta Querétaro",
      "casas en renta Ciudad Meseta",
      "renta Meseta Querétaro",
      "Meseta de Altta Homes renta",
      "casa en renta Payunia",
      "casa en renta Piamonte",
      "renta Tíbet Meseta",
      "departamento en renta Meseta",
    ],
    whatsapp: "Hola, busco casa en renta en Ciudad Meseta.",
    faq: FAQ_MESETA,
  },
  {
    slug: "departamentos-en-renta-meseta",
    h1: "Departamentos en renta en Meseta",
    titulo: "Departamentos en renta en Meseta (Ciudad Meseta), Querétaro",
    descripcion:
      "Depas y departamentos en renta en Meseta: Ciudad Meseta (Tíbet, Piamonte y más). Planta baja, planta alta y amueblados. Fotos, precio y requisitos. BLAV.",
    intro: [
      "¿Buscas depa en renta en Meseta? Aquí están los departamentos que BLAV tiene disponibles hoy en Ciudad Meseta, frente a Sonterra.",
      "Planta baja, planta alta o amueblado: cada ficha trae fotos reales, precio y requisitos. Escríbenos y agenda tu visita.",
    ],
    zona: "Ciudad Meseta",
    operaciones: ["renta"],
    tipos: ["departamento"],
    palabras: [
      "departamento en renta Meseta",
      "depa en renta Meseta",
      "departamento en renta Ciudad Meseta",
      "departamento amueblado en renta Meseta",
    ],
    whatsapp: "Hola, busco departamento en renta en Meseta.",
    faq: FAQ_MESETA,
  },
  {
    slug: "casas-en-venta-ciudad-meseta",
    h1: "Casas en venta en Meseta",
    titulo: "Casas en venta en Meseta (Ciudad Meseta), Querétaro",
    descripcion:
      "Casas en venta y preventa en Meseta: Ciudad Meseta (Meseta de Altta Homes, Payunia, Piamonte, Privalto). Contado, Infonavit o crédito bancario. Asesoría BLAV.",
    intro: [
      "Casas nuevas y de reventa en Ciudad Meseta, frente a Sonterra: fraccionamientos cerrados con amenidades y la vida diaria en Querétaro.",
      "Te asesoramos con contado, Infonavit o crédito bancario. Precios sujetos a cambio y disponibilidad.",
    ],
    zona: "Ciudad Meseta",
    operaciones: ["venta", "preventa"],
    tipos: RESIDENCIAL,
    palabras: [
      "casa en venta Meseta",
      "casa en venta en Meseta Querétaro",
      "casas en venta Ciudad Meseta",
      "Meseta de Altta Homes venta",
      "preventa Ciudad Meseta",
      "casa con Infonavit Meseta",
    ],
    whatsapp: "Hola, busco casa en venta en Ciudad Meseta.",
    faq: FAQ_MESETA,
  },
  {
    slug: "casas-en-renta-queretaro",
    h1: "Casas y departamentos en renta en Querétaro",
    titulo: "Casas en renta en Querétaro",
    descripcion:
      "Casas y departamentos en renta en Querétaro: Ciudad Meseta, Tres Cantos, Juriquilla, Zibatá y más. Fotos, precio y requisitos claros. BLAV Bienes Raíces.",
    intro: [
      "Todas las casas y departamentos en renta que BLAV tiene disponibles en Querétaro, con fotos reales, precio y requisitos.",
      "Dinos tu presupuesto y la zona que buscas y te mandamos las opciones que te quedan.",
    ],
    operaciones: ["renta"],
    tipos: RESIDENCIAL,
    palabras: ["casas en renta Querétaro", "departamentos en renta Querétaro", "renta de casas Querétaro"],
    whatsapp: "Hola, busco casa en renta en Querétaro.",
  },
  {
    slug: "casas-en-venta-queretaro",
    h1: "Casas y departamentos en venta en Querétaro",
    titulo: "Casas en venta en Querétaro",
    descripcion:
      "Casas y departamentos en venta y preventa en Querétaro. Contado, Infonavit o crédito bancario. Fotos, precio y asesoría directa con BLAV Bienes Raíces.",
    intro: [
      "Casas y departamentos en venta y preventa que BLAV comercializa en Querétaro, con fotos, precio y ubicación.",
      "Te acompañamos en todo el proceso: visita, crédito Infonavit o bancario y escrituración.",
    ],
    operaciones: ["venta", "preventa"],
    tipos: RESIDENCIAL,
    palabras: ["casas en venta Querétaro", "departamentos en venta Querétaro", "casa con Infonavit Querétaro"],
    whatsapp: "Hola, busco casa en venta en Querétaro.",
  },
  {
    slug: "locales-comerciales-queretaro",
    h1: "Locales comerciales y oficinas en Querétaro",
    titulo: "Locales comerciales en renta y venta en Querétaro",
    descripcion:
      "Locales comerciales, oficinas y bodegas en renta y venta en Querétaro y Ciudad Meseta. Ubicación, medidas y precio. Asesoría BLAV Bienes Raíces.",
    intro: [
      "Locales, oficinas y bodegas en renta y venta que BLAV comercializa en Querétaro y Ciudad Meseta.",
      "Cuéntanos tu giro y te decimos qué espacio te conviene.",
    ],
    operaciones: ["renta", "venta", "preventa"],
    tipos: COMERCIAL,
    palabras: ["local en renta Querétaro", "local comercial Meseta", "oficinas en renta Querétaro"],
    whatsapp: "Hola, busco un local comercial en Querétaro.",
  },
];

export function getLanding(slug: string): Landing | undefined {
  return LANDINGS.find((l) => l.slug === slug);
}

export function propiedadesDeLanding(l: Landing, todas: Propiedad[]): Propiedad[] {
  return todas.filter(
    (p) =>
      (p.estado === "disponible" || p.estado === "reservado") &&
      l.operaciones.includes(p.operacion) &&
      l.tipos.includes(p.tipo) &&
      (!l.zona || zonaDe(p) === l.zona),
  );
}

// La página de búsqueda que mejor corresponde a una propiedad (para enlazarla).
export function landingDePropiedad(p: Propiedad): Landing | undefined {
  return (
    LANDINGS.find((l) => l.zona && propiedadesDeLanding(l, [{ ...p, estado: "disponible" }]).length) ||
    LANDINGS.find((l) => propiedadesDeLanding(l, [{ ...p, estado: "disponible" }]).length)
  );
}
