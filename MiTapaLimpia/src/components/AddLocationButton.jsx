export default function AddLocationButton({ onClick, className = "" }) {
  return (
    <button
      onClick={onClick}
      className={`w-14 h-14 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center hover:scale-110 ${className}`}
      aria-label="Agregar nuevo contenedor"
      title="Agregar nuevo contenedor"
    >
      <svg
        className="w- h-7"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 4v16m8-8H4"
        />
      </svg>
    </button>
  );
}
