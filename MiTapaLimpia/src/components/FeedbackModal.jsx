import { useState } from "react";
import { submitFeedback } from "../services/feedbackService.js";
import { getDeviceId } from "../utils/deviceId.js";
import {
  FEEDBACK_MAX_LENGTH,
  validateFeedbackMessage,
} from "../utils/feedback.js";
import { useNotification } from "../context/notificationStore.js";

const FEEDBACK_KINDS = [
  { value: "error", label: "Error" },
  { value: "sugerencia", label: "Sugerencia" },
];

export default function FeedbackModal({ isOpen, onClose }) {
  const { notify } = useNotification();
  const [kind, setKind] = useState("error");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const messageError = validateFeedbackMessage(message);
  const trimmedMessage = message.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (messageError) {
      notify("error", messageError);
      return;
    }

    setIsSubmitting(true);

    try {
      await submitFeedback({
        kind,
        message: trimmedMessage,
        device_id: getDeviceId(),
      });
      notify("success", "Reporte enviado correctamente");
      setKind("error");
      setMessage("");
      onClose();
    } catch (err) {
      notify(
        "error",
        err.message || "Error al enviar el reporte. Intenta nuevamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between rounded-t-xl bg-gradient-to-r from-emerald-500 to-green-600 px-6 py-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4-.84L3 20l1.3-3.9A7.9 7.9 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            Reportar un error o sugerencia
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="-my-2 -mr-1 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20"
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

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label
              htmlFor="feedback-kind"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Tipo de reporte *
            </label>
            <select
              id="feedback-kind"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
            >
              {FEEDBACK_KINDS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="feedback-message"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Mensaje *
            </label>
            <textarea
              id="feedback-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              placeholder="Cuéntanos qué pasó o qué mejorarías…"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
              required
            />
            <p className="mt-1 text-xs text-gray-500">
              {trimmedMessage.length}/{FEEDBACK_MAX_LENGTH} caracteres
            </p>
          </div>

          {messageError && trimmedMessage.length > 0 && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800">
              {messageError}
            </p>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 flex-1 rounded-lg border border-gray-300 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50"
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-11 flex-1 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-2 text-white transition-colors hover:from-emerald-600 hover:to-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Enviando..." : "Enviar reporte"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}