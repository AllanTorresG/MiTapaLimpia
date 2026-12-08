import { getTrashContainers } from "../services/containerService";
import { getColonias } from "../services/coloniasService";
import { getRoutesSummary } from "../services/routesService";
import { useState, useEffect, useMemo } from "react";

export default function InfoPanel({ filter, onClose, className = "" }) {
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [colonias, setColonias] = useState([]);
  const [selectedColonia, setSelectedColonia] = useState("");
  const [routesSummary, setRoutesSummary] = useState([]);
  const [routesLoading, setRoutesLoading] = useState(false);
  const [routesError, setRoutesError] = useState(null);

  useEffect(() => {
    const fetchContainers = async () => {
      try {
        const data = await getTrashContainers();
        setContainers(data || []);
      } catch {
        setError("No se han podido cargar los depositos...");
      } finally {
        setLoading(false);
      }
    };

    fetchContainers();
  }, []);

  useEffect(() => {
    if (filter !== "rutas") return;

    let active = true;

    const fetchRoutesData = async () => {
      setRoutesLoading(true);
      setRoutesError(null);
      try {
        const [coloniasData, summaryData] = await Promise.all([
          getColonias(),
          getRoutesSummary(),
        ]);
        if (!active) return;
        setColonias(Array.isArray(coloniasData) ? coloniasData : []);
        setRoutesSummary(Array.isArray(summaryData) ? summaryData : []);
      } catch {
        if (active) {
          setRoutesError("No se pudieron cargar los reportes de rutas.");
        }
      } finally {
        if (active) setRoutesLoading(false);
      }
    };

    fetchRoutesData();

    return () => {
      active = false;
    };
  }, [filter]);

  const routesRow = useMemo(
    () =>
      routesSummary.find((row) => row.neighbourhood === selectedColonia) ||
      null,
    [routesSummary, selectedColonia],
  );

  const containersCount = containers.filter(
    (container) => container.deposit_T === "C",
  );

  const truckCount = containers.filter(
    (container) => container.deposit_T === "T",
  );

  const verifiedContainer = containersCount.filter(
    (container) => container.is_verified === true,
  );
  const verifiedTruck = truckCount.filter(
    (container) => container.is_verified === true,
  );

  const panelConfig = {
    camiones: {
      title: "Sitios de recolección",
      icon: "🚛",
      color: "from-amber-500 to-orange-600",
      description: "Información sobre los sitios de recolección identificados.",
      informacion:
        "Los sitios de recolección estan pensados para el deposito de residuos recogido por tricicleros por lo que hacer uso de estos sitios puede generar un costo.",
      registrados: truckCount.length,
      verificados: verifiedTruck.length,
    },
    contenedores: {
      title: "Contenedores de Basura",
      icon: "🗑️",
      color: "from-emerald-500 to-green-600",
      description:
        "Información sobre las ubicaciones con contenedores de recolección disponibles.",
      informacion:
        "Los contenedores de basura unicamente pueden ser utilizados para depositar residuos domesticos, evita sanciones depositando otro tipo de residuos, asi como esta prohibido el sacar el contenido de estos para otros fines.",
      registrados: containersCount.length,
      verificados: verifiedContainer.length,
    },
    rutas: {
      title: "Rutas de recoleccion",
      icon: "🚛",
      color: "from-amber-500 to-orange-600",
      description:
        "Información sobre los horarios de recolección en tu colonia.",
      informacion: "Proximamente",
      registrados: "--",
      verificados: "--",
    },
  };

  const config = panelConfig[filter];

  if (!config) return null;

  return (
    <div
      className={`flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-emerald-200 bg-white shadow-lg ${className}`}
    >
      <div
        className={`bg-gradient-to-r ${config.color} px-4 py-2.5 sm:px-6 sm:py-4 flex items-center justify-between`}
      >
        <div className="flex items-center gap-3">
          <span className="text-xl sm:text-2xl">{config.icon}</span>
          <h2 className="text-white font-semibold text-base sm:text-lg">
            {config.title}
          </h2>
        </div>
        <button
          onClick={onClose}
          className="-my-1 -mr-1 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20"
          aria-label="Cerrar panel"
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

      <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-6">
        {filter === "rutas" ? (
          <div className="space-y-3 sm:space-y-4">
            <p className="text-gray-600 text-xs sm:text-sm leading-snug sm:leading-relaxed">
              {config.description}
            </p>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="text-xs sm:text-sm text-amber-800">
                La información mostrada es un promedio basado en reportes de
                otros usuarios; no es información proporcionada por el
                municipio.
              </p>
            </div>

            <div>
              <label
                htmlFor="routes-colonia"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Colonia
              </label>
              <select
                id="routes-colonia"
                value={selectedColonia}
                onChange={(e) => setSelectedColonia(e.target.value)}
                className="min-h-11 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors text-sm"
              >
                <option value="">Selecciona una colonia</option>
                {colonias.map((col) => (
                  <option
                    key={`${col.zip_code}-${col.neighbourhood}`}
                    value={col.neighbourhood}
                  >
                    {col.neighbourhood} CP: {col.zip_code}
                  </option>
                ))}
              </select>
            </div>

            {routesLoading && (
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-gray-500 text-sm">Cargando reportes...</p>
              </div>
            )}

            {routesError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">{routesError}</p>
              </div>
            )}

            {!routesLoading && !routesError && !selectedColonia && (
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-gray-500 text-sm">
                  Selecciona una colonia para ver los días con más reportes.
                </p>
              </div>
            )}

            {!routesLoading && !routesError && selectedColonia && !routesRow && (
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-gray-500 text-sm">
                  Aún no hay reportes para esta colonia.
                </p>
              </div>
            )}

            {!routesLoading && !routesError && routesRow && (
              <div className="space-y-2">
                <h3 className="font-medium text-gray-800 text-sm sm:text-base">
                  Días con más reportes
                </h3>
                {routesRow.days.map((dayInfo) => (
                  <div
                    key={dayInfo.day}
                    className="flex items-center justify-between gap-2 bg-gray-50 rounded-lg px-3 py-2.5 text-xs sm:text-sm"
                  >
                    <span className="font-medium text-gray-800">
                      {dayInfo.day}
                    </span>
                    <span className="text-gray-600">{dayInfo.time_range}</span>
                    <span className="text-gray-500">
                      {dayInfo.reports} reporte
                      {dayInfo.reports === 1 ? "" : "s"}
                    </span>
                  </div>
                ))}
                <p className="text-xs text-gray-500">
                  Total de reportes: {routesRow.total_reports}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2 sm:space-y-4">
            <p className="text-gray-600 text-xs sm:text-sm leading-snug sm:leading-relaxed">
              {config.description}
            </p>

            {loading && (
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-gray-500 text-sm">Cargando depósitos...</p>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="border-t border-gray-200 pt-2.5 sm:pt-4">
              <h3 className="font-medium text-gray-800 text-sm sm:text-base mb-1.5 sm:mb-3">
                Información General
              </h3>
              <div className="space-y-2 text-xs sm:text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Total registrados:</span>
                  <span className="font-medium text-gray-800">
                    {config.registrados}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Verificados:</span>
                  <span className="font-medium text-gray-800">
                    {config.verificados}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-2.5 sm:pt-4">
              <h3 className="font-medium text-gray-800 text-sm sm:text-base mb-2">
                Detalles
              </h3>
              <div className="bg-gray-50 rounded-lg p-2.5 sm:p-4 text-center">
                <p className="text-gray-500 text-xs sm:text-sm">
                  {config.informacion}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
