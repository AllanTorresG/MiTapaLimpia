import "./App.css";
import { useState, useEffect, useRef } from "react";
import Map from "./components/Map.jsx";
import FilterButtons from "./components/FilterButtons.jsx";
import InfoPanel from "./components/InfoPanel.jsx";
import AddLocationButton from "./components/AddLocationButton.jsx";
import AddLocationModal from "./components/AddLocationModal.jsx";
import LocateButton from "./components/LocateButton.jsx";
import DisclaimerModal from "./components/DisclaimerModal.jsx";
import ReportTruckSightingButton from "./components/ReportTruckSightingButton.jsx";
import TruckSightingModal from "./components/TruckSightingModal.jsx";
import NearbyContainers from "./components/NearbyContainers.jsx";
import LoadingOverlay from "./components/LoadingOverlay.jsx";
import HeaderTitle from "./components/HeaderTitle.jsx";
import AboutModal from "./components/AboutModal.jsx";
import FeedbackModal from "./components/FeedbackModal.jsx";
import {
  getNearbyContainers,
  getTrashContainers,
} from "./services/containerService";
import { useNotification } from "./context/notificationStore.js";
import { shouldRefreshNearby } from "./utils/geo.js";

const DEFAULT_LOCATION = {
  latitude: 14.906464,
  longitude: -92.263425,
};

function App() {
  const [selectedFilter, setSelectedFilter] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSelectingLocation, setIsSelectingLocation] = useState(false);
  const [isConfirmingLocation, setIsConfirmingLocation] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  // [MiTapaLimpia] Disclaimer is shown on every reload unless the user opted out.
  const [showDisclaimer, setShowDisclaimer] = useState(
    () => localStorage.getItem("mitapalimpia_disclaimer_never_show") !== "true",
  );
  const [showSightingModal, setShowSightingModal] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [containers, setContainers] = useState([]);
  const [containersLoading, setContainersLoading] = useState(true);
  const [nearbyContainers, setNearbyContainers] = useState([]);
  const [nearbyLoading, setNearbyLoading] = useState(true);
  const [containersRefresh, setContainersRefresh] = useState(0);
  const [nearbyExpanded, setNearbyExpanded] = useState(false);
  const [extraCount, setExtraCount] = useState(0);
  const [mapView, setMapView] = useState(null);
  const [locateUserTrigger, setLocateUserTrigger] = useState(0);
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [nearbyLocation, setNearbyLocation] = useState(DEFAULT_LOCATION);
  const lastNearbyRefreshRef = useRef(null);
  const locationErrorNotifiedRef = useRef(false);

  const { notify } = useNotification();

  useEffect(() => {
    if (!navigator.geolocation) {
      notify(
        "error",
        "La geolocalización no está disponible en este dispositivo",
      );
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 10000,
    };

    const handleSuccess = (position) => {
      const nextLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      setLocation(nextLocation);

      if (shouldRefreshNearby(lastNearbyRefreshRef.current, nextLocation)) {
        lastNearbyRefreshRef.current = nextLocation;
        setNearbyLocation(nextLocation);
      }
    };

    const handleError = () => {
      if (locationErrorNotifiedRef.current) {
        return;
      }

      locationErrorNotifiedRef.current = true;
      notify("error", "Usuario no proporciono ubicación");
    };

    const watchId = navigator.geolocation.watchPosition(
      handleSuccess,
      handleError,
      options,
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [notify]);

  useEffect(() => {
    const fetchContainers = async () => {
      setContainersLoading(true);
      try {
        const data = await getTrashContainers();
        setContainers(data || []);
      } catch (error) {
        console.error("Error fetching containers:", error);
        setContainers([]);
      } finally {
        setContainersLoading(false);
      }
    };

    fetchContainers();
  }, [containersRefresh]);

  useEffect(() => {
    const fetchNearbyContainers = async () => {
      setNearbyLoading(true);
      try {
        const response = await getNearbyContainers(nearbyLocation);

        const data = await response.json();

        setNearbyContainers(data);
      } catch {
        notify("error", "Error al obtener los contenedores cercanos");
        setNearbyContainers([]);
      } finally {
        setNearbyLoading(false);
      }
    };
    if (nearbyLocation) {
      fetchNearbyContainers();
    }
  }, [nearbyLocation, notify, containersRefresh]);

  const nearbyIds = new Set(
    nearbyContainers.map((container) => String(container.id)),
  );
  const extraContainers = containers.filter(
    (container) => !nearbyIds.has(String(container.id)),
  );

  const handleCloseDisclaimer = () => {
    setShowDisclaimer(false);
  };

  const handleFilterSelect = (filter) => {
    setSelectedFilter((prev) => (prev === filter ? null : filter));
    setNearbyExpanded(false);
    setExtraCount(0);
  };

  const handleClosePanel = () => {
    setSelectedFilter(null);
  };

  const handleToggleNearby = () => {
    setExtraCount(0);
    setNearbyExpanded((prev) => !prev);
  };

  const handleLoadMore = () => {
    setExtraCount((prev) => prev + 10);
  };

  const handleShowAll = () => {
    setExtraCount(extraContainers.length);
  };

  const handleOpenAddModal = () => {
    setShowAddModal(true);
    setSelectedLocation(null);
    setIsSelectingLocation(false);
    setIsConfirmingLocation(false);
  };

  const handleCloseAddModal = () => {
    setShowAddModal(false);
    setIsSelectingLocation(false);
    setIsConfirmingLocation(false);
    setSelectedLocation(null);
  };

  const handleContainerCreated = (container) => {
    setContainersRefresh((prev) => prev + 1);

    if (container?.latitude != null && container?.longitude != null) {
      const latitude = Number(container.latitude);
      const longitude = Number(container.longitude);

      if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
        setMapView({ center: [latitude, longitude], zoom: 17 });
      }
    }
  };

  const handleOpenSightingModal = () => {
    setShowSightingModal(true);
  };

  const handleCloseSightingModal = () => {
    setShowSightingModal(false);
  };

  const handleStartLocationSelection = () => {
    setIsSelectingLocation(true);
    setIsConfirmingLocation(false);
    setShowAddModal(false);
  };

  const handleLocationSelect = (latlng) => {
    setSelectedLocation({ lat: latlng.lat, lng: latlng.lng });
    setIsSelectingLocation(false);
    setIsConfirmingLocation(true);
  };

  const handleLocationSelectClose = () => {
    setShowAddModal(true);
    setIsSelectingLocation(false);
    setIsConfirmingLocation(false);
  };

  const handleLocationDrag = (latlng) => {
    setSelectedLocation({ lat: latlng.lat, lng: latlng.lng });
  };

  const handleConfirmLocation = () => {
    setIsConfirmingLocation(false);
    setShowAddModal(true);
  };

  const handleReselectLocation = () => {
    setSelectedLocation(null);
    setIsConfirmingLocation(false);
    setIsSelectingLocation(true);
  };

  // [MiTapaLimpia] Locate-me button: fly to the user's location using the map's initial-load logic.
  const handleLocateUser = () => {
    setMapView(null);
    setLocateUserTrigger((prev) => prev + 1);
  };

  const handleContainerClick = (container) => {
    if (container.latitude && container.longitude) {
      setMapView({
        center: [
          parseFloat(container.latitude),
          parseFloat(container.longitude),
        ],
        zoom: 17,
      });
      setNearbyExpanded(false);
      setExtraCount(0);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-br from-emerald-50 to-green-100 pb-[env(safe-area-inset-bottom)] lg:min-h-screen">
      {showDisclaimer && <DisclaimerModal onClose={handleCloseDisclaimer} />}
      <div className="flex h-dvh flex-col lg:h-auto">
      <header
        className={`shrink-0 bg-white/80 backdrop-blur-sm shadow-md border-b border-emerald-200 ${
          showDisclaimer ? "blur-sm pointer-events-none" : ""
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 lg:py-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex flex-col items-center gap-0.5 sm:items-start">
              <img
                src="./img/logo_large.png"
                alt="MiTapaLimpia — contenedores de basura en Tapachula"
                className="h-8 sm:h-11 lg:h-14 w-auto"
              />
              <HeaderTitle />
            </div>
            <div className="flex items-center justify-center gap-2 sm:justify-end sm:gap-3">
              <button
                type="button"
                onClick={() => setShowFeedback(true)}
                aria-label="Reportar un error o sugerencia"
                className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white px-3 text-sm font-medium text-emerald-800 shadow-sm transition-colors hover:bg-emerald-50"
              >
                <svg
                  className="h-5 w-5"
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
                <span className="hidden sm:inline">Reportar</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAbout(true)}
                aria-label="Acerca de MiTapaLimpia"
                className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white px-3 text-sm font-medium text-emerald-800 shadow-sm transition-colors hover:bg-emerald-50"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="hidden sm:inline">Acerca de</span>
              </button>
              <FilterButtons
                selectedFilter={selectedFilter}
                onFilterSelect={handleFilterSelect}
              />
            </div>
          </div>
        </div>
      </header>
      <main
        className={`flex w-full max-w-7xl flex-1 flex-col min-h-0 mx-auto px-2 sm:px-4 lg:px-8 py-2 sm:py-3 lg:py-6 ${
          showDisclaimer ? "blur-sm pointer-events-none" : ""
        }`}
      >
        <div className="flex flex-1 flex-col gap-2 min-h-0 lg:flex-none lg:flex-row lg:gap-6 lg:h-[calc(100vh-200px)] lg:min-h-[380px]">
          <div className="flex flex-col flex-1 gap-1.5 min-h-0">
            <div className="flex-1 min-h-0 lg:h-full">
              <div className="h-full bg-white rounded-xl shadow-lg border border-emerald-200 overflow-hidden relative">
                <Map
                  containers={containers}
                  isSelectingLocation={isSelectingLocation}
                  onLocationSelect={handleLocationSelect}
                  userLocation={location}
                  selectedLocation={selectedLocation}
                  isConfirmingLocation={isConfirmingLocation}
                  onLocationDragEnd={handleLocationDrag}
                  mapCenter={mapView?.center}
                  mapZoom={mapView?.zoom}
                  locateUserTrigger={locateUserTrigger}
                />

                <LoadingOverlay
                  show={containersLoading}
                  message="Cargando contenedores…"
                />

                <div
                  className={`absolute right-3 bottom-6 z-[1000] flex-col gap-2 items-center lg:right-4 lg:bottom-6 lg:flex ${
                    isSelectingLocation || isConfirmingLocation
                      ? "hidden"
                      : "flex"
                  }`}
                >
                  <ReportTruckSightingButton
                    onClick={handleOpenSightingModal}
                  />
                  <AddLocationButton onClick={handleOpenAddModal} />
                </div>

                <div
                  className={`absolute left-3 bottom-6 z-[1000] lg:left-4 lg:bottom-6 ${
                    isSelectingLocation || isConfirmingLocation
                      ? "hidden"
                      : "block"
                  }`}
                >
                  <LocateButton onClick={handleLocateUser} />
                </div>

                {isSelectingLocation && (
                  <div className="absolute top-2 left-1/2 z-[1000] flex max-w-[90%] -translate-x-1/2 items-center gap-2 rounded-2xl bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white shadow-lg sm:top-4 sm:gap-3 sm:rounded-full sm:px-4 sm:py-2 sm:text-sm">
                    <span className="min-w-0">
                      Haz clic en el mapa para seleccionar la ubicación
                    </span>
                    <button
                      onClick={handleLocationSelectClose}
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
                )}
                {isConfirmingLocation && (
                  <div className="absolute bottom-2 sm:bottom-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-white rounded-lg shadow-xl border border-emerald-200 p-1.5 sm:p-3 flex flex-col sm:flex-row gap-1.5 sm:gap-2 items-center max-w-[95%]">
                    <span className="text-[11px] sm:text-sm text-gray-700 font-medium text-center">
                      ¿Es correcta esta ubicación?
                    </span>
                    <div className="flex gap-1.5 sm:gap-2">
                      <button
                        onClick={handleReselectLocation}
                        className="min-h-11 px-3 py-2 text-xs sm:px-4 sm:py-2 sm:text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
                      >
                        Seleccionar de nuevo
                      </button>
                      <button
                        onClick={handleConfirmLocation}
                        className="min-h-11 px-3 py-2 text-xs sm:px-4 sm:py-2 sm:text-sm bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-lg hover:from-emerald-600 hover:to-green-700 transition-colors whitespace-nowrap"
                      >
                        Confirmar ubicación
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div
              className={`shrink-0 lg:hidden ${
                nearbyExpanded ? "h-[50dvh]" : ""
              }`}
            >
              {selectedFilter ? (
                <InfoPanel
                  filter={selectedFilter}
                  onClose={handleClosePanel}
                  className="max-h-[55dvh]"
                />
              ) : (
                <NearbyContainers
                  variant="carousel"
                  containers={nearbyContainers}
                  loading={nearbyLoading}
                  onContainerClick={handleContainerClick}
                  expanded={nearbyExpanded}
                  onToggleExpand={handleToggleNearby}
                  extraContainers={extraContainers}
                  extraCount={extraCount}
                  onLoadMore={handleLoadMore}
                  onShowAll={handleShowAll}
                />
              )}
            </div>
          </div>

          <div className="hidden lg:block lg:w-80 h-full">
            {selectedFilter ? (
              <InfoPanel filter={selectedFilter} onClose={handleClosePanel} />
            ) : (
              <NearbyContainers
                variant="sidepanel"
                containers={nearbyContainers}
                loading={nearbyLoading}
                onContainerClick={handleContainerClick}
                extraContainers={extraContainers}
                extraCount={extraCount}
                onLoadMore={handleLoadMore}
                onShowAll={handleShowAll}
              />
            )}
          </div>
        </div>
      </main>
      </div>
      <AboutModal
        isOpen={showAbout}
        onClose={() => setShowAbout(false)}
        onOpenFeedback={() => {
          setShowAbout(false);
          setShowFeedback(true);
        }}
      />
      <FeedbackModal
        isOpen={showFeedback}
        onClose={() => setShowFeedback(false)}
      />
      <AddLocationModal
        isOpen={showAddModal}
        onClose={handleCloseAddModal}
        onCreated={handleContainerCreated}
        selectedLocation={selectedLocation}
        onStartSelection={handleStartLocationSelection}
        isSelectingLocation={isSelectingLocation}
      />
      <TruckSightingModal
        isOpen={showSightingModal}
        onClose={handleCloseSightingModal}
      />
    </div>
  );
}

export default App;
