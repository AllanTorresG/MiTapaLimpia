const EARTH_RADIUS_METERS = 6371000;
const NEARBY_REFRESH_THRESHOLD_METERS = 50;

const toRadians = (degrees) => (degrees * Math.PI) / 180;

export function distanceMeters(from, to) {
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  const deltaLat = toRadians(to.latitude - from.latitude);
  const deltaLon = toRadians(to.longitude - from.longitude);

  const haversine =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;

  return (
    2 *
    EARTH_RADIUS_METERS *
    Math.asin(Math.min(1, Math.sqrt(haversine)))
  );
}

export function shouldRefreshNearby(
  previous,
  next,
  thresholdMeters = NEARBY_REFRESH_THRESHOLD_METERS,
) {
  if (!previous) {
    return true;
  }

  return distanceMeters(previous, next) >= thresholdMeters;
}
