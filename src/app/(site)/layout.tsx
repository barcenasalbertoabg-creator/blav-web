import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WhatsAppFAB from "@/components/layout/WhatsAppFAB";
import NavTracker from "@/components/layout/NavTracker";
import AsistenteLauncher from "@/components/asistente/AsistenteLauncher";
import SnowfallLoader from "@/components/layout/SnowfallLoader";
import MusicaNavidad from "@/components/navidad/MusicaNavidad";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  // ASISTENTE_ENABLED=false apaga el botón (y la API responde 503) sin tocar código.
  const asistenteActivo = process.env.ASISTENTE_ENABLED === "true";
  return (
    <>
      <NavTracker />
      <Navbar />
      <main>{children}</main>
      <Footer />
      {asistenteActivo && <AsistenteLauncher />}
      <WhatsAppFAB />
      <SnowfallLoader />
      <MusicaNavidad />
    </>
  );
}
