import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import NearbyContainers from "./NearbyContainers.jsx";

const containers = [
  {
    id: 1,
    title: "Contenedor cercano",
    deposit_T: "C",
    description: "Cerca de mí",
    is_verified: true,
    is_active: true,
    distance_km: 0.34,
  },
  {
    id: 2,
    title: "Sitio lejano",
    deposit_T: "T",
    description: "Lejos de mí",
    is_verified: false,
    is_active: true,
    distance_km: 1.5,
  },
];

describe("NearbyContainers", () => {
  it("shows distances under 1 km in meters and the rest in km", () => {
    const html = renderToStaticMarkup(
      <NearbyContainers containers={containers} />,
    );

    expect(html).toContain("~340mts");
    expect(html).toContain("~1.50km");
  });
});