import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const source = readFileSync(
  fileURLToPath(new URL("./ContainerPopup.jsx", import.meta.url)),
  "utf8",
);

describe("ContainerPopup device id sourcing", () => {
  it("obtains the device id through the shared getDeviceId helper", () => {
    expect(source).toContain("getDeviceId()");
  });

  it("does not touch localStorage directly for the device id", () => {
    expect(source).not.toContain("localStorage");
  });
});