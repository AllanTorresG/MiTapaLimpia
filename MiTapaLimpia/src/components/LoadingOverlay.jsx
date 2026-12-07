export default function LoadingOverlay({
  show = true,
  message = "Cargando…",
  className = "",
}) {
  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`absolute inset-0 z-[1002] flex flex-col items-center justify-center gap-3 bg-white/70 backdrop-blur-[1px] px-4 text-center ${className}`}
    >
      <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-emerald-200 border-t-emerald-600 sm:h-10 sm:w-10" />
      <p className="text-xs font-medium text-emerald-800 sm:text-sm">{message}</p>
    </div>
  );
}
