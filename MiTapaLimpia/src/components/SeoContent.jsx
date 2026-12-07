import { FAQ_ITEMS } from "../seo/faqItems.js";

export default function SeoContent() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
      <details className="group rounded-xl border border-emerald-200 bg-white/80 shadow-sm">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-emerald-800 sm:text-base">
          Acerca de MiTapaLimpia
        </summary>
        <div className="space-y-6 px-4 pb-6 text-sm text-gray-700 sm:text-base">
          <div>
            <h2 className="mb-2 text-lg font-bold text-emerald-900">
              Acerca de MiTapaLimpia
            </h2>
            <p>
              MiTapaLimpia es un mapa comunitario para encontrar contenedores
              de basura y sitios de recolección en Tapachula, Chiapas. Explora
              los puntos cercanos, consulta las rutas del camión de basura y
              ayuda a mantener la información actualizada entre todos los
              vecinos.
            </p>
          </div>
          <div>
            <h2 className="mb-2 text-lg font-bold text-emerald-900">
              ¿Cómo funciona?
            </h2>
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                Explora el mapa y localiza los contenedores y sitios de
                recolección de tu colonia.
              </li>
              <li>
                Verifica que un contenedor siga en su lugar o reporta si está
                dañado o ausente.
              </li>
              <li>
                Propón nuevas ubicaciones y reporta el paso del camión de
                basura para ayudar a la comunidad.
              </li>
            </ol>
          </div>
          <div>
            <h2 className="mb-2 text-lg font-bold text-emerald-900">
              Preguntas frecuentes
            </h2>
            <div className="space-y-2">
              {FAQ_ITEMS.map((item) => (
                <details
                  key={item.question}
                  className="rounded-lg border border-emerald-100 bg-emerald-50/50 px-3 py-2"
                >
                  <summary className="cursor-pointer list-none font-medium text-emerald-900">
                    {item.question}
                  </summary>
                  <p className="mt-1 text-gray-700">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </details>
    </section>
  );
}
