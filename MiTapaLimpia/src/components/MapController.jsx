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
  const lastCenter = useRef(center);
  const initialUserLocation = useRef(userLocation);
  const hasFollowedInitialLocation = useRef(false);

  useEffect(() => {
    // [MiTapaLimpia] Locate-me button: always fly to the latest user location.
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
      if (center !== lastCenter.current) {
        lastCenter.current = center;
        map.flyTo(center, zoom || 16, {
          duration: 1,
        });
      }
      return;
    }

    // [MiTapaLimpia] Follow the user only on the first GPS fix, not on every update.
    if (
      userLocation &&
      !hasFollowedInitialLocation.current &&
      userLocation !== initialUserLocation.current
    ) {
      hasFollowedInitialLocation.current = true;

      map.flyTo([userLocation.latitude, userLocation.longitude], zoom || 17, {
        duration: 1,
      });
    }
  }, [center, zoom, map, userLocation, locateUserTrigger]);

  return null;
}
