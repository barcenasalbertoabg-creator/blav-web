import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aviso de privacidad · BLAV Bienes Raíces",
  description: "Aviso de privacidad integral de BLAV Bienes Raíces.",
};

const RESPONSABLE = "Alberto Bárcenas Guevara";
const DOMICILIO = "Av. Monte Everest 110, La Meseta, C.P. 38183";
const CORREO = "abarcenas@blav.com.mx";
const FECHA = "10 de diciembre de 2026";

export default function AvisoPrivacidadPage() {
  return (
    <main className="pt-16 md:pt-20">
      <section className="bg-blav-navy py-16 md:py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="gold-label mb-6 inline-block">BLAV Bienes Raíces</span>
          <h1 className="font-display text-4xl md:text-5xl text-white leading-tight">
            Aviso de privacidad integral
          </h1>
          <p className="font-sans text-white/60 mt-4 text-sm">Última actualización: {FECHA}</p>
        </div>
      </section>

      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 font-sans text-blav-black/80 leading-relaxed space-y-8 text-[15px]">
          <div>
            <h2 className="font-display text-2xl text-blav-black mb-3">1. Responsable</h2>
            <p>
              {RESPONSABLE}, que opera comercialmente como <strong>BLAV Bienes Raíces</strong>, con
              domicilio en {DOMICILIO}, es responsable del tratamiento de tus datos personales,
              conforme a la Ley Federal de Protección de Datos Personales en Posesión de los
              Particulares.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl text-blav-black mb-3">2. Datos que recabamos</h2>
            <p>
              Por WhatsApp, redes sociales, nuestro sitio web y formularios podemos recabar:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Identificación y contacto: nombre, teléfono, WhatsApp y correo electrónico.</li>
              <li>
                Datos del inmueble que nos compartes: ubicación, superficies, características,
                estado, fotografías y precio esperado.
              </li>
              <li>
                Datos patrimoniales: situación del inmueble (si tiene escritura, crédito vigente,
                adeudos, copropiedad o sucesión en trámite) y, en operaciones de renta o compra,
                información de ingresos, forma de pago o crédito.
              </li>
            </ul>
            <p className="mt-2">
              No solicitamos datos personales sensibles. Para tratar tus datos patrimoniales te
              pedimos tu consentimiento expreso.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl text-blav-black mb-3">3. Para qué usamos tus datos</h2>
            <p>Finalidades necesarias para el servicio que nos pides:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Elaborar y entregarte tu Opinión de Valor Comercial.</li>
              <li>
                Atender tu solicitud de compra, venta o renta: mostrarte propiedades, agendar
                visitas, darte seguimiento y preparar la documentación de la operación.
              </li>
              <li>Contactarte por WhatsApp, llamada o correo sobre tu solicitud.</li>
            </ul>
            <p className="mt-3">Finalidades adicionales (no necesarias para el servicio):</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Enviarte propiedades u ofertas que puedan interesarte.</li>
              <li>Estadísticas internas para mejorar nuestro servicio.</li>
            </ul>
            <p className="mt-2">
              Si no quieres que usemos tus datos para estas finalidades adicionales, escríbenos al
              correo de la sección 6. Negarte no afecta el servicio que nos pediste.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl text-blav-black mb-3">4. Con quién los compartimos</h2>
            <p>
              No vendemos ni rentamos tus datos. Solo los compartimos cuando es necesario para
              tu operación y con tu conocimiento: por ejemplo, con el propietario o el asesor de
              la contraparte, notarías, instituciones de crédito o empresas de póliza jurídica de
              arrendamiento, o cuando una autoridad lo requiera conforme a la ley.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl text-blav-black mb-3">5. Cómo limitar su uso</h2>
            <p>
              Puedes pedirnos en cualquier momento que dejemos de enviarte mensajes o que
              limitemos el uso de tus datos, escribiendo al correo de la sección 6.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl text-blav-black mb-3">6. Derechos ARCO</h2>
            <p>
              Tienes derecho a acceder, rectificar y cancelar tus datos, así como a oponerte a su
              tratamiento. Envía tu solicitud a <strong>{CORREO}</strong> con tu nombre, un medio
              para responderte, una identificación y la descripción clara de lo que solicitas.
              Te responderemos por el mismo medio en los plazos que marca la ley.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl text-blav-black mb-3">7. Cambios a este aviso</h2>
            <p>
              Cualquier cambio a este aviso lo publicaremos en esta página
              (blav.com.mx/aviso-de-privacidad), con su fecha de actualización.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
