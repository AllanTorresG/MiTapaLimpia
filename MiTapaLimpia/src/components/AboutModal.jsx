import SeoContent from "./SeoContent.jsx";
import DonationSection from "./DonationSection.jsx";

export default function AboutModal({ isOpen, onClose, onOpenFeedback }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      <div className="relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-emerald-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-emerald-900">
            Acerca de MiTapaLimpia
          </h2>
          <button
            onClick={onClose}
            className="-my-2 -mr-1 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100"
            aria-label="Cerrar"
          >
            <svg
              className="h-5 w-5"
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

        <div className="overflow-y-auto p-6">
          <SeoContent />
          <DonationSection />
          <button
            type="button"
            onClick={onOpenFeedback}
            className="mt-4 text-sm text-emerald-700 underline transition-colors hover:text-emerald-800"
          >
            ¿Encontraste un error o tienes una sugerencia? Reportarlo
          </button>

          <a
            href="https://www.facebook.com/share/1APhpEi7Pu/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex items-center justify-center gap-2 opacity-50 transition-opacity hover:opacity-90"
          >
            <img
              src="/img/nutrix_isotype.png"
              alt="Nutrix Software Labs"
              className="h-7 w-7 rounded-md"
            />
            <span className="text-xs text-gray-500">
              Desarrollado por Nutrix | Software Labs
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}