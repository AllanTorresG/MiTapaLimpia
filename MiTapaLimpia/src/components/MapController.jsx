import { useMap } from "react-leaflet";
import { useEffect, useRef } from "react";

export default function MapController({
  center,
  zoom,
  userLocation,
  locateUserTrigger = 0,
}) {
  const map = useMap();
  const lastLocateUserTrigger = useRef(locateUserTrigger);

  useEffect(() => {
    // [MiTapaLimpia] Locate-me button: reuse the initial-load fly-to-user logic.
    if (locateUserTrigger !== lastLocateUserTrigger.current) {
      lastLocateUserTrigger.current = locateUserTrigger;

      if (userLocation) {
        map.flyTo(
          [userLocation.latitude, userLocation.longitude],
          zoom || 17,
          { duration: 1 },
        );
      }
      return;
    }

    if (center && Array.isArray(center) && center.length === 2) {
      map.flyTo(center, zoom || 16, {
        duration: 1,
      });
    } else if (userLocation) {
      map.flyTo([userLocation.latitude, userLocation.longitude], zoom || 17, {
        duration: 1,
      });
    }
  }, [center, zoom, map, userLocation, locateUserTrigger]);

  return null;
}
