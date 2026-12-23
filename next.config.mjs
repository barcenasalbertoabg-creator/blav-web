/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  // El studio de Sanity usa styled-components y otros paquetes que necesitan transpilación
  transpilePackages: ["@sanity/ui", "sanity", "@sanity/vision"],
  // Excluir del bundle de webpack; se cargan como módulos Node.js nativos en la API route
  experimental: {
    serverComponentsExternalPackages: ["@react-pdf/renderer"],
    // Tipografías e imágenes que la ficha en PDF lee del disco
    outputFileTracingIncludes: {
      "/api/ficha-tecnica/[tipo]/[slug]": ["./public/fonts/ficha/*.woff", "./public/images/logo-blav.png", "./public/images/alberto-ficha.jpg"],
    },
  },
  // Tarjeta digital de Alberto: página estática en public/tarjeta (sin enlaces desde el sitio, noindex)
  async rewrites() {
    return [
      { source: "/tarjeta", destination: "/tarjeta/index.html" },
      // Enlace corto de la ficha en PDF, para mandarlo por WhatsApp (se abre en pantalla)
      { source: "/ficha/proyecto/:slug", destination: "/api/ficha-tecnica/proyecto/:slug?ver=1" },
      { source: "/ficha/:slug", destination: "/api/ficha-tecnica/propiedad/:slug?ver=1" },
    ];
  },
  async headers() {
    return [
      {
        source: "/tarjeta/alberto-barcenas.vcf",
        headers: [{ key: "Content-Type", value: "text/vcard; charset=utf-8" }],
      },
    ];
  },
};

export default nextConfig;
