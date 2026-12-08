import { useNotification } from "../context/notificationStore.js";
import { copyTextToClipboard } from "../utils/clipboard.js";

const CLABE_DISPLAY = "012 133 02995066263 8";
const CLABE_VALUE = "012133029950662638";

export default function DonationSection() {
  const { notify } = useNotification();

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(CLABE_VALUE);
    notify(
      ok ? "success" : "error",
      ok
        ? "CLABE copiada"
        : "No se pudo copiar la CLABE. Cópiala manualmente.",
    );
  };

  return (
    <section className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
      <h2 className="text-base font-semibold text-emerald-900">
        ¿Te gustaría donar para mantener este servicio activo?
      </h2>
      <p className="mt-2 text-sm text-gray-700">
        MiTapaLimpia es un servicio vecinal y gratuito, sin anuncios ni fines
        de lucro. El hosting, el dominio y el mantenimiento corren por cuenta
        de quien lo cuida. Si la app te sirve y quieres que siga en línea,
        cualquier aportación ayuda. ¡Gracias por cuidar Tapachula contigo!
      </p>
      <div className="mt-3 rounded-lg border border-emerald-200 bg-white p-3">
        <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">
          Transferencia SPEI (CLABE)
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm text-gray-900">
            {CLABE_DISPLAY}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-11 rounded-lg bg-emerald-600 px-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            Copiar CLABE
          </button>
        </div>
      </div>
    </section>
  );
}