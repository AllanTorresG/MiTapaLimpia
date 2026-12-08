import { afterEach, describe, expect, it } from "vitest";
import { generateDeviceId, getDeviceId } from "./deviceId.js";

describe("generateDeviceId", () => {
  it("produces a uuid-shaped id", () => {
    expect(generateDeviceId()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
  });
});

function installStorage(initial = null) {
  const store = new Map(initial ? [["device_id", initial]] : []);
  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
  };
  return store;
}

describe("getDeviceId", () => {
  afterEach(() => {
    delete globalThis.localStorage;
  });

  it("returns the stored id without creating a new one", () => {
    installStorage("11111111-1111-4111-8111-111111111111");

    expect(getDeviceId()).toBe("11111111-1111-4111-8111-111111111111");
  });

  it("creates, persists and reuses a new id", () => {
    const store = installStorage();

    const first = getDeviceId();

    expect(first).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(store.get("device_id")).toBe(first);
    expect(getDeviceId()).toBe(first);
  });
});