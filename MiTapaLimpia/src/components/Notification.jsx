import { useEffect } from "react";

export default function Notification({ type, message, onClose }) {
  const styles = {
    success: "bg-green-100 text-green-800 border-green-500",
    error: "bg-red-100 text-red-800 border-red-500",
    warning: "bg-yellow-100 text-yellow-800 border-yellow-500",
    info: "bg-blue-100 text-blue-800 border-blue-500",
  };

  const icons = {
    success: "✓",
    error: "✕",
    warning: "⚠",
    info: "ⓘ",
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`flex items-start justify-between gap-2 p-4 border-l-4 rounded-md shadow-md ${styles[type]}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="font-bold text-lg">{icons[type]}</span>

        <p className="min-w-0 break-words">{message}</p>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar notificación"
        className="-my-3 -mr-3 flex min-h-11 min-w-11 flex-shrink-0 items-center justify-center rounded-md font-bold hover:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
      >
        ✕
      </button>
    </div>
  );
}
