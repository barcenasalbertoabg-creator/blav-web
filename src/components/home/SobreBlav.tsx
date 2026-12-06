import Image from "next/image";
import AnimatedSection from "@/components/ui/AnimatedSection";
import SantaHat from "@/components/navidad/SantaHat";

export default function SobreBlav() {
  const waUrl =
    "https://wa.me/524428378891?text=Hola%20Alberto%2C%20me%20gustar%C3%ADa%20platicar%20sobre%20una%20propiedad.";

  return (
    <section className="py-20 md:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">

          {/* Foto */}
          <AnimatedSection className="flex justify-center md:justify-end">
            <div className="relative w-72 h-72 md:w-80 md:h-80 lg:w-96 lg:h-96 shrink-0">
              <div className="absolute inset-0 border border-gold/30 translate-x-4 translate-y-4" />
              <div className="relative w-full h-full overflow-hidden bg-blav-gray">
                <Image
                  src="/images/alberto-barcenas.png"
                  alt="Alberto Bárcenas — Fundador y Director Comercial de BLAV"
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 768px) 288px, 384px"
                  priority
                />
              </div>
              {/* Gorrito de temporada sobre la cabeza (proporcional al tamaño de la foto) */}
              <SantaHat style={{ left: "25%", top: "-14%", width: "42%" }} inclinacion={-10} />
            </div>
          </AnimatedSection>

          {/* Bio */}
          <AnimatedSection delay={0.15}>
            <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-4">
              Quién está detrás de BLAV
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-blav-black mb-1 leading-tight">
              Alberto Bárcenas
            </h2>
            <p className="font-sans text-sm text-gold tracking-wide mb-6">
              Fundador y Director Comercial
            </p>
            <div className="space-y-4 mb-8">
              <p className="font-sans text-blav-grayMid leading-relaxed">
                Alberto Bárcenas es el fundador y Director Comercial de BLAV Bienes Raíces, firma
                inmobiliaria en Querétaro enfocada en hacer que las operaciones sucedan de forma
                clara, ágil y bien ejecutada.
              </p>
              <p className="font-sans text-blav-grayMid leading-relaxed">
                Su enfoque es práctico y directo: entender lo que cada cliente necesita y
                acompañarlo durante todo el proceso con información real de mercado, estrategia
                comercial y seguimiento constante.
              </p>
              <p className="font-sans text-blav-grayMid leading-relaxed">
                Trabaja tanto con clientes finales como con inversionistas en propiedades
                residenciales, comerciales e industriales, combinando conocimiento del mercado
                local con estrategias efectivas de comercialización.
              </p>
            </div>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold inline-flex items-center gap-2"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              Hablar con Alberto
            </a>
          </AnimatedSection>

        </div>
      </div>
    </section>
  );
}
