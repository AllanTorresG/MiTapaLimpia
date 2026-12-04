import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocationSelector } from "./LocationSelector";
import MapController from "./MapController";
import ContainerPopup from "./ContainerPopup";

const containerIcon = new L.Icon({
  iconUrl: "./public/img/container_marker.png",
  shadowUrl: "",

  iconSize: [38, 38],
  iconAnchor: [20, 40],
  popupAnchor: [20, 10],
});

const truckIcon = new L.Icon({
  iconUrl: "./public/img/truck_marker.png",
  shadowUrl: "",

  iconSize: [38, 38],
  iconAnchor: [0, 10],
  popupAnchor: [20, 10],
});

const currentLocationIcon = new L.Icon({
  iconUrl: "./public/img/current_pos_marker.png",
  shadowUrl: "",

  iconSize: [38, 38],
  iconAnchor: [0, 30],
  popupAnchor: [20, 10],
});

const selectedLocationIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const dataToArray = (a, x) => {
  return [Number(a), Number(x)];
};

export default function Map({
  containers = [],
  isSelectingLocation = false,
  onLocationSelect,
  selectedLocation,
  isConfirmingLocation = false,
  onLocationDragEnd,
  mapCenter,
  mapZoom,
  userLocation,
  locateUserTrigger = 0,
}) {
  return (
    <MapContainer
      center={[userLocation.latitude, userLocation.longitude]}
      zoom={20}
      scrollWheelZoom={true}
      className="h-full w-full"
      style={{ cursor: isSelectingLocation ? "crosshair" : "" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapController
        center={mapCenter}
        zoom={mapZoom}
        userLocation={userLocation}
        locateUserTrigger={locateUserTrigger}
      />

      <LocationSelector
        isSelecting={isSelectingLocation}
        onLocationSelect={onLocationSelect}
      />

      <>
        {containers.map((container, index) => (
          <Marker
            key={container.id || index}
            position={dataToArray(container.latitude, container.longitude)}
            icon={container.deposit_T === "C" ? containerIcon : truckIcon}
            opacity={container.is_active ? 1 : 0}
          >
            <Popup className="container-popup">
              <ContainerPopup container={container} />
            </Popup>
          </Marker>
        ))}

        {/* Current user location */}

        <Marker
          position={[userLocation.latitude, userLocation.longitude]}
          icon={currentLocationIcon}
        />

        {selectedLocation && (
          <Marker
            position={[selectedLocation.lat, selectedLocation.lng]}
            icon={selectedLocationIcon}
            draggable={isConfirmingLocation}
            eventHandlers={
              isConfirmingLocation && onLocationDragEnd
                ? {
                    dragend: (e) => {
                      const marker = e.target;
                      const position = marker.getLatLng();
                      onLocationDragEnd(position);
                    },
                  }
                : {}
            }
          >
            <Popup>
              {isConfirmingLocation
                ? "Arrastra el marcador para ajustar la ubicación"
                : "Ubicación seleccionada"}
            </Popup>
          </Marker>
        )}
      </>
    </MapContainer>
  );
}
