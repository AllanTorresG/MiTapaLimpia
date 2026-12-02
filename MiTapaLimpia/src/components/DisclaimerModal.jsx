import { useState } from "react";

export default function DisclaimerModal({ onClose }) {
  const [isVisible, setIsVisible] = useState(true);
  const [neverShowAgain, setNeverShowAgain] = useState(false);

  const handleClose = () => {
    // [MiTapaLimpia] Disclaimer shows on every reload unless "never show again" is checked.
    if (neverShowAgain) {
      localStorage.setItem("mitapalimpia_disclaimer_never_show", "true");
    } else {
      localStorage.removeItem("mitapalimpia_disclaimer_never_show");
    }
    setIsVisible(false);
    onClose();
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md"></div>

      <div className="relative bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-emerald-500 to-green-600 px-6 py-4 flex items-center justify-between rounded-t-xl">
          <h2 className="text-white font-semibold text-lg flex items-center gap-2">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Aviso / Disclaimer
          </h2>
          <button
            onClick={handleClose}
            className="-my-2 -mr-1 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20"
            aria-label="Cerrar"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-amber-800 font-medium">
              Información Importante
            </p>
          </div>

          <div className="space-y-3 text-gray-700 text-sm leading-relaxed">
            <p>
              <strong>Bienvenido a Mi Tapa Limpia</strong>
            </p>
            <p>
              Esta aplicación tiene como objetivo mostrar la ubicación de
              contenedores de basura y sitios de recolectores en el área de
              cobertura.
            </p>
            <p>
              La información presentada en este mapa es proporcionada únicamente
              con fines informativos y puede no estar actualizada en tiempo
              real.
            </p>
            <p>
              Los usuarios pueden agregar nuevas ubicaciones, las cuales serán
              revisadas y verificadas conforme a los procedimientos
              establecidos.
            </p>
            <p className="text-gray-700 italic">
              <strong>
                Este sitio no tiene relacion alguna con el gobierno municipal de
                Tapachula. Esta siendo desarrollado por y para vecinos de la
                ciudad.
              </strong>
            </p>
          </div>

          <div className="pt-4 border-t border-gray-200 space-y-3">
            <label className="flex min-h-11 cursor-pointer select-none items-center gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={neverShowAgain}
                onChange={(event) => setNeverShowAgain(event.target.checked)}
                className="h-5 w-5 accent-emerald-600"
              />
              <span>No mostrar este aviso de nuevo</span>
            </label>
            <button
              onClick={handleClose}
              className="min-h-11 w-full px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-lg hover:from-emerald-600 hover:to-green-700 transition-colors font-medium"
            >
              Aceptar y Continuar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
