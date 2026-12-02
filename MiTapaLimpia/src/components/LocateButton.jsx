// [MiTapaLimpia] Map control that flies the map to the user's current location.
export default function LocateButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-11 h-11 bg-white/95 text-emerald-600 border border-emerald-200 hover:bg-emerald-50 rounded-full shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center hover:scale-105"
      aria-label="Centrar en mi ubicación"
      title="Centrar en mi ubicación"
    >
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <circle cx="12" cy="12" r="3" strokeWidth={2} />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 2v3M12 19v3M2 12h3M19 12h3"
        />
      </svg>
    </button>
  );
}
