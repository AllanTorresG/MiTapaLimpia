export function generateDeviceId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");

    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  return "00000000-0000-4000-8000-000000000000";
}

export function getDeviceId() {
  const hasStorage = typeof localStorage !== "undefined";
  const stored = hasStorage ? localStorage.getItem("device_id") : null;

  if (stored) {
    return stored;
  }

  const deviceId = generateDeviceId();

  if (hasStorage) {
    localStorage.setItem("device_id", deviceId);
  }

  return deviceId;
}