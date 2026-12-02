import { useState } from "react";
import { createTrashContainer } from "../services/containerService";
import { useNotification } from "../context/NotificationContext";

export default function AddLocationModal({
  isOpen,
  onClose,
  onCreated,
  selectedLocation,
  onStartSelection,
  isSelectingLocation,
}) {
  const { notify } = useNotification();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    deposit_T: "C",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedLocation) {
      setError("Por favor selecciona una ubicación en el mapa");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const dataToSend = {
        latitude: selectedLocation.lat.toFixed(6),
        longitude: selectedLocation.lng.toFixed(6),
        title: formData.title,
        deposit_T: formData.deposit_T,
        description: formData.description,
        is_verified: false,
        is_active: true,
      };

      const created = await createTrashContainer(dataToSend);

      notify("success", "Contenedor registrado exitosamente");

      onCreated?.(created);

      onClose();

      setFormData({ title: "", description: "", deposit_T: "C" });
    } catch {
      setError("Error al agregar la ubicación. Por favor intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({ title: "", description: "", deposit_T: "C" });
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      ></div>

      <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-emerald-500 to-green-600 px-6 py-4 flex items-center justify-between rounded-t-xl">
          <h2 className="text-white font-semibold text-mid">
            ¿Encontraste un contenedor que no tenemos registrado?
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Ubicación
            </label>
            <select
              name="deposit_T"
              value={formData.deposit_T}
              onChange={handleChange}
              className="min-h-11 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
              required
            >
              <option value="C">Contenedor</option>
              <option value="T">Sitio de recolección</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="min-h-11 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
              placeholder="Ej: Contenedor Calle Principal"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción / Dirección *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors resize-none"
              placeholder="Ej: Esquina con Av. Central"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ubicación *
            </label>
            {selectedLocation ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                <p className="text-sm text-emerald-800 font-medium mb-1">
                  Ubicación seleccionada
                </p>
                <p className="text-xs text-emerald-700">
                  Lat: {selectedLocation.lat.toFixed(6)}, Lng:{" "}
                  {selectedLocation.lng.toFixed(6)}
                </p>
                <button
                  type="button"
                  onClick={onStartSelection}
                  className="mt-1 inline-flex min-h-11 items-center px-1 text-xs text-emerald-600 underline hover:text-emerald-700"
                >
                  Cambiar ubicación
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onStartSelection}
                className={`min-h-11 w-full px-4 py-3 border-2 border-dashed rounded-lg transition-colors ${
                  isSelectingLocation
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                    : "border-gray-300 hover:border-emerald-400 hover:bg-emerald-50 text-gray-600 hover:text-emerald-700"
                }`}
              >
                {isSelectingLocation
                  ? "Haz clic en el mapa para seleccionar..."
                  : "Seleccionar ubicación en el mapa"}
              </button>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="min-h-11 flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-11 flex-1 px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-lg hover:from-emerald-600 hover:to-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
