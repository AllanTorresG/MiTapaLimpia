export const TRUCK_SIGHTING_DAYS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

export const TRUCK_SIGHTING_TIME_RANGES = [
  "06:00 - 08:00",
  "08:00 - 10:00",
  "10:00 - 12:00",
  "12:00 - 14:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
  "18:00 - 20:00",
  "20:00 - 22:00",
];

export function isTruckSightingComplete({ colony, day, time_range } = {}) {
  return Boolean(colony && day && time_range);
}

export function buildTruckSightingPayload({ colony, day, time_range }, deviceId) {
  return {
    colony,
    day,
    time_range,
    device_id: deviceId,
  };
}