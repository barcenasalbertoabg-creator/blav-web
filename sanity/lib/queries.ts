// Proyección reutilizable para normalizar imágenes
const IMAGE_FIELDS = `{
  "urlExterna": urlExterna,
  "asset": asset->{ url, _id }
}`;

const PROJECT_FIELDS = `
  "slug": slug.current,
  nombre,
  categoria,
  estado,
  destacado,
  ubicacion {
    ciudad,
    zona,
    descripcion,
    maps_url,
    "maps_embed_url": "",
    "coordenadas": coordenadas{ lat, lng }
  },
  amenidades,
  "precio_desde": precioDesde,
  "moneda": coalesce(moneda, "MXN"),
  "nota_precio": notaPrecio,
  "descripcion_corta": descripcionCorta,
  "descripcion_larga": descripcionLarga,
  "cifras_clave": cifrasClave[]{ numero, unidad, descripcion },
  "caracteristicas": caracteristicas[]{ label, valor },
  "pabellones": pabellones[]{ nombre, detalle },
  "contexto_mercado": contextoMercado{ titulo, puntos },
  "imagenPortadaRaw": imagenPortada ${IMAGE_FIELDS},
  "imagenesRaw": imagenes[]${IMAGE_FIELDS},
  "whatsapp_mensaje": whatsappMensaje,
  "cta_label": ctaLabel,
  "desarrollador": desarrollador{ nombre, descripcion },
  "seo": seo{
    titulo,
    descripcion,
    "ogImagenRaw": ogImagen ${IMAGE_FIELDS}
  }
`;

export const ALL_PROJECTS_QUERY = `
  *[_type == "project" && estado == "activo"] | order(destacado desc, nombre asc) {
    ${PROJECT_FIELDS}
  }
`;

export const FEATURED_PROJECTS_QUERY = `
  *[_type == "project" && estado == "activo" && destacado == true][0...3] | order(nombre asc) {
    ${PROJECT_FIELDS}
  }
`;

// Sin tope de cantidad: usada por el hero slideshow
export const ALL_FEATURED_PROJECTS_QUERY = `
  *[_type == "project" && estado == "activo" && destacado == true] | order(nombre asc) {
    ${PROJECT_FIELDS}
  }
`;

export const PROJECT_BY_SLUG_QUERY = `
  *[_type == "project" && slug.current == $slug][0] {
    ${PROJECT_FIELDS}
  }
`;

export const ALL_SLUGS_QUERY = `
  *[_type == "project"]{ "slug": slug.current }.slug
`;

// ── PROPIEDADES ──────────────────────────────────────────────────────────────

const PROPIEDAD_FIELDS = `
  "slug": slug.current,
  titulo,
  tipo,
  operacion,
  estado,
  destacado,
  "descripcion_corta": descripcionCorta,
  precio,
  "mostrar_precio": coalesce(mostrarPrecio, true),
  "moneda": coalesce(moneda, "MXN"),
  "nota_precio": notaPrecio,
  "proyecto": proyecto->{ "slug": slug.current, nombre },
  "imagenPortadaRaw": imagenPortada ${IMAGE_FIELDS},
  "imagenesRaw": imagenes[]${IMAGE_FIELDS},
  superficie,
  "superficie_terreno": superficieTerreno,
  recamaras,
  banos,
  "medios_banos": mediosBanos,
  estacionamientos,
  niveles,
  antiguedad,
  amenidades,
  "caracteristicas": caracteristicas[]{ label, valor },
  "descripcion_larga": descripcionLarga,
  "ubicacion": ubicacion{
    ciudad,
    zona,
    zonaFiltro,
    descripcion,
    maps_url,
    "coordenadas": coordenadas{ lat, lng }
  },
  mantenimiento,
  "whatsapp_mensaje": whatsappMensaje,
  "cta_label": ctaLabel,
  "seo": seo{
    titulo,
    descripcion,
    "ogImagenRaw": ogImagen ${IMAGE_FIELDS}
  }
`;

export const ALL_PROPIEDADES_QUERY = `
  *[_type == "propiedad"] | order(destacado desc, _createdAt desc) {
    ${PROPIEDAD_FIELDS}
  }
`;

// Destacadas en home: incluye vendidas/rentadas para mostrar badge (social proof)
export const FEATURED_PROPIEDADES_QUERY = `
  *[_type == "propiedad" && destacado == true][0...4] | order(_createdAt desc) {
    ${PROPIEDAD_FIELDS}
  }
`;

// Sin tope de cantidad: usada por el hero slideshow
export const ALL_FEATURED_PROPIEDADES_QUERY = `
  *[_type == "propiedad" && destacado == true] | order(_createdAt desc) {
    ${PROPIEDAD_FIELDS}
  }
`;

export const PROPIEDAD_BY_SLUG_QUERY = `
  *[_type == "propiedad" && slug.current == $slug][0] {
    ${PROPIEDAD_FIELDS}
  }
`;

export const ALL_PROPIEDAD_SLUGS_QUERY = `
  *[_type == "propiedad"]{ "slug": slug.current }.slug
`;

// ── ARTÍCULOS DE BLOG ────────────────────────────────────────────────────────

const ARTICULO_FIELDS = `
  "slug": slug.current,
  titulo,
  "categoria": coalesce(categoria, "consejos"),
  "descripcion_corta": descripcionCorta,
  "imagenPortadaRaw": imagenPortada ${IMAGE_FIELDS},
  fecha,
  "tiempo_lectura": tiempoLectura,
  "video_youtube": videoYoutube,
  contenido,
  "seo": seo{
    titulo,
    descripcion,
    "ogImagenRaw": ogImagen ${IMAGE_FIELDS}
  }
`;

export const ALL_ARTICULOS_QUERY = `
  *[_type == "articulo" && (!defined(fecha) || dateTime(fecha + "T20:00:00Z") <= dateTime(now()))] | order(fecha desc) {
    ${ARTICULO_FIELDS}
  }
`;

export const ARTICULO_BY_SLUG_QUERY = `
  *[_type == "articulo" && slug.current == $slug][0] {
    ${ARTICULO_FIELDS}
  }
`;

export const ALL_ARTICULO_SLUGS_QUERY = `
  *[_type == "articulo"]{ "slug": slug.current }.slug
`;

// ── TESTIMONIOS ───────────────────────────────────────────────────────────────

export const FEATURED_TESTIMONIOS_QUERY = `
  *[_type == "testimonio" && destacado == true] | order(_createdAt asc) {
    nombre,
    "cargo_o_tipo_operacion": cargoOTipoOperacion,
    texto,
    calificacion,
    "fotoRaw": foto ${IMAGE_FIELDS},
    "fotoOperacionRaw": fotoOperacion ${IMAGE_FIELDS},
    destacado
  }
`;

// ── GALERÍA DE CIERRES ────────────────────────────────────────────────────────

export const GALERIA_CIERRES_QUERY = `
  *[_type == "galeriaCierre" && defined(imagen.asset)]
    | order(coalesce(orden, 999999) asc, _createdAt desc) {
    _id,
    pie,
    "imagen": imagen {
      asset,
      hotspot,
      crop,
      "width": asset->metadata.dimensions.width,
      "height": asset->metadata.dimensions.height,
      "lqip": asset->metadata.lqip
    }
  }
`;
