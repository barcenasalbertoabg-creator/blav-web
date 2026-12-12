import type { Metadata } from "next";
import Link from "next/link";
import { getAllPropiedades } from "@/lib/propiedades";
import PropiedadCard from "@/components/propiedades/PropiedadCard";
import AnimatedSection from "@/components/ui/AnimatedSection";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Operaciones cerradas — BLAV Bienes Raíces",
  description:
    "Propiedades que BLAV Bienes Raíces ya vendió o rentó en Querétaro y Ciudad Meseta.",
};

export default async function CerradasPage() {
  const todas = await getAllPropiedades();
  const cerradas = todas.filter((p) => p.estado === "vendido" || p.estado === "rentado" || p.estado === "cerrado");
  const vendidas = cerradas.filter((p) => p.estado === "vendido").length;
  const rentadas = cerradas.filter((p) => p.estado === "rentado").length;

  return (
    <div className="pt-16 md:pt-20">
      <section className="py-16 md:py-20 bg-blav-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-3">Nuestro trabajo</p>
          <h1 className="section-title mb-4">Operaciones cerradas</h1>
          <p className="section-subtitle max-w-xl">
            {vendidas} {vendidas === 1 ? "propiedad vendida" : "propiedades vendidas"} y {rentadas}{" "}
            {rentadas === 1 ? "rentada" : "rentadas"} con BLAV. ¿Quieres vender o rentar la tuya?
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link href="/propiedades" className="btn-gold">Ver propiedades disponibles</Link>
            <a
              href="https://wa.me/524428160850?text=Hola%2C%20quiero%20vender%20o%20rentar%20mi%20propiedad%20con%20BLAV."
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-xs tracking-widest uppercase px-6 py-3 border border-blav-black/30 hover:border-gold"
            >
              Quiero vender o rentar
            </a>
          </div>
        </div>
      </section>
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {cerradas.map((p, i) => (
            <AnimatedSection key={p.slug} delay={Math.min(i, 8) * 0.05}>
              <PropiedadCard propiedad={p} />
            </AnimatedSection>
          ))}
        </div>
      </section>
    </div>
  );
}
