import { describe, expect, it } from "vitest";
import {
  TRUCK_SIGHTING_DAYS,
  TRUCK_SIGHTING_TIME_RANGES,
  isTruckSightingComplete,
  buildTruckSightingPayload,
} from "./truckSighting";

describe("TRUCK_SIGHTING_DAYS", () => {
  it("lists the seven days of the week in order", () => {
    expect(TRUCK_SIGHTING_DAYS).toEqual([
      "Lunes",
      "Martes",
      "Miércoles",
      "Jueves",
      "Viernes",
      "Sábado",
      "Domingo",
    ]);
  });
});

describe("TRUCK_SIGHTING_TIME_RANGES", () => {
  it("lists eight two-hour slots from 06:00 to 22:00", () => {
    expect(TRUCK_SIGHTING_TIME_RANGES).toHaveLength(8);
    expect(TRUCK_SIGHTING_TIME_RANGES[0]).toBe("06:00 - 08:00");
    expect(TRUCK_SIGHTING_TIME_RANGES[7]).toBe("20:00 - 22:00");
  });
});

describe("isTruckSightingComplete", () => {
  it("is true when colony, day and time_range are present", () => {
    expect(
      isTruckSightingComplete({
        colony: "Centro",
        day: "Lunes",
        time_range: "06:00 - 08:00",
      }),
    ).toBe(true);
  });

  it("is false when any field is missing or empty", () => {
    expect(isTruckSightingComplete({ day: "Lunes", time_range: "06:00 - 08:00" })).toBe(false);
    expect(isTruckSightingComplete({ colony: "Centro", time_range: "06:00 - 08:00" })).toBe(false);
    expect(isTruckSightingComplete({ colony: "Centro", day: "Lunes" })).toBe(false);
    expect(isTruckSightingComplete({ colony: "", day: "Lunes", time_range: "06:00 - 08:00" })).toBe(false);
  });

  it("is false for undefined input", () => {
    expect(isTruckSightingComplete()).toBe(false);
  });
});

describe("buildTruckSightingPayload", () => {
  it("maps the form fields to the API payload including device_id", () => {
    expect(
      buildTruckSightingPayload(
        { colony: "Centro", day: "Lunes", time_range: "06:00 - 08:00" },
        "device-123",
      ),
    ).toEqual({
      colony: "Centro",
      day: "Lunes",
      time_range: "06:00 - 08:00",
      device_id: "device-123",
    });
  });

  it("does not leak extra form fields into the payload", () => {
    const payload = buildTruckSightingPayload(
      {
        colony: "Centro",
        day: "Lunes",
        time_range: "06:00 - 08:00",
        zip_code: "30700",
        notes: "hola",
      },
      "device-123",
    );

    expect(Object.keys(payload).sort()).toEqual([
      "colony",
      "day",
      "device_id",
      "time_range",
    ]);
  });
});