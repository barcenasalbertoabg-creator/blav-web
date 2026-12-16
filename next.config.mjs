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
  serverExternalPackages: ["@react-pdf/renderer"],
  // Tarjeta digital de Alberto: página estática en public/tarjeta (sin enlaces desde el sitio, noindex)
  async rewrites() {
    return [{ source: "/tarjeta", destination: "/tarjeta/index.html" }];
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
