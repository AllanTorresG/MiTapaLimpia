import { useMapEvents } from "react-leaflet";

export function LocationSelector({ isSelecting, onLocationSelect }) {
  useMapEvents({
    click(e) {
      if (isSelecting) {
        onLocationSelect(e.latlng);
      }
    },
  });
  return null;
}
