import { describe, expect, it } from "vitest";
import { distanceMeters, shouldRefreshNearby } from "./geo";

const base = { latitude: 14.9, longitude: -92.26 };

describe("distanceMeters", () => {
  it("returns 0 for the same point", () => {
    expect(distanceMeters(base, { ...base })).toBe(0);
  });

  it("computes the approximate distance from a latitude difference", () => {
    const distance = distanceMeters(base, {
      latitude: 14.9005,
      longitude: -92.26,
    });

    expect(distance).toBeGreaterThan(50);
    expect(distance).toBeLessThan(60);
  });
});

describe("shouldRefreshNearby", () => {
  it("refreshes when there is no previous location", () => {
    expect(shouldRefreshNearby(null, base)).toBe(true);
  });

  it("does not refresh for movement under the threshold", () => {
    const next = { latitude: 14.9003, longitude: -92.26 };

    expect(shouldRefreshNearby(base, next)).toBe(false);
  });

  it("refreshes at or beyond the threshold", () => {
    const next = { latitude: 14.9006, longitude: -92.26 };

    expect(shouldRefreshNearby(base, next)).toBe(true);
  });

  it("supports a custom threshold", () => {
    const next = { latitude: 14.9003, longitude: -92.26 };

    expect(shouldRefreshNearby(base, next, 20)).toBe(true);
  });
});
