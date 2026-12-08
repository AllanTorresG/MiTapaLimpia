import { describe, expect, it } from "vitest";
import { generateDeviceId } from "./deviceId.js";

describe("generateDeviceId", () => {
  it("produces a uuid-shaped id", () => {
    expect(generateDeviceId()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
  });
});