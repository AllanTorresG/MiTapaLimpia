import { useState, useEffect } from "react";
import { getColonias } from "../services/coloniasService";
import { reportTruckSighting } from "../services/containerService";

const DAYS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

const TIME_RANGES = [
  "06:00 - 08:00",
  "08:00 - 10:00",
  "10:00 - 12:00",
  "12:00 - 14:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
  "18:00 - 20:00",
  "20:00 - 22:00",
];

export default function TruckSightingModal({ isOpen, onClose }) {
  const [colonias, setColonias] = useState([]);
  const [loadingColonias, setLoadingColonias] = useState(false);
  const [errorColonias, setErrorColonias] = useState(null);
  const [formData, setFormData] = useState({
    neighbourhood: "",
    day: "",
    time_range: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchColonias();
    }
  }, [isOpen]);

  const fetchColonias = async () => {
    setLoadingColonias(true);
    setErrorColonias(null);
    try {
      const data = await getColonias();
      setColonias(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorColonias(
        "No se pudieron cargar las colonias. Por favor intenta nuevamente.",
      );
    } finally {
      setLoadingColonias(false);
    }
  };

  const handleColoniaChange = (e) => {
    const selectedValue = e.target.value;
    if (!selectedValue) {
      setFormData((prev) => ({ ...prev, colony: "", zip_code: "" }));
      return;
    }

    const selectedColonia = colonias.find((col) => {
      if (col.id) return col.id.toString() === selectedValue;
      if (col.colony && col.zip_code) return `${col.colony}` === selectedValue;
      if (col.label) return col.label === selectedValue;
      return false;
    });

    if (selectedColonia) {
      const colonyName = selectedColonia.colony || selectedColonia.name || "";
      setFormData((prev) => ({
        ...prev,
        colony: colonyName,
      }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.colony || !formData.day || !formData.time_range) {
      setError("Por favor completa todos los campos");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await reportTruckSighting(formData);
      alert("Reporte enviado correctamente");
      setFormData({
        colony: "",
        day: "",
        time_range: "",
      });
      onClose();
    } catch (err) {
      setError("Error al enviar el reporte. Por favor intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      colony: "",
      zip_code: "",
      day: "",
      time_range: "",
    });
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
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-4 flex items-center justify-between rounded-t-xl">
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
                d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"
              />
            </svg>
            Reportar Paso de Camión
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
              Colonia con Código Postal *
            </label>
            {loadingColonias ? (
              <div className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 text-sm">
                Cargando colonias...
              </div>
            ) : errorColonias ? (
              <div className="space-y-2">
                <div className="bg-red-50 border border-red-200 rounded-lg p-2">
                  <p className="text-xs text-red-600">{errorColonias}</p>
                </div>
                <button
                  type="button"
                  onClick={fetchColonias}
                  className="inline-flex min-h-11 items-center px-1 text-xs text-blue-600 underline hover:text-blue-700"
                >
                  Reintentar
                </button>
              </div>
            ) : (
              <select
                onChange={handleColoniaChange}
                className="min-h-11 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                required
                value={formData.colony}
              >
                <option value="">Selecciona una colonia</option>
                {colonias.map((col, index) => (
                  <option key={col.id || index} value={col.neighbourhood}>
                    {col.neighbourhood} CP: {col.zip_code}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Día *
            </label>
            <select
              name="day"
              value={formData.day}
              onChange={handleChange}
              className="min-h-11 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
              required
            >
              <option value="">Selecciona un día</option>
              {DAYS.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rango de Horario *
            </label>
            <select
              name="time_range"
              value={formData.time_range}
              onChange={handleChange}
              className="min-h-11 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
              required
            >
              <option value="">Selecciona un rango horario</option>
              {TIME_RANGES.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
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
              className="min-h-11 flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={
                !formData.colony || !formData.day || !formData.time_range
              }
            >
              {isSubmitting ? "Enviando..." : "Enviar Reporte"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
