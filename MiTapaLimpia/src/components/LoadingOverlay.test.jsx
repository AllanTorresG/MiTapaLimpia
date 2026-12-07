import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LoadingOverlay from "./LoadingOverlay";

describe("LoadingOverlay", () => {
  it("announces the loading message when shown", () => {
    const html = renderToStaticMarkup(
      <LoadingOverlay show message="Cargando contenedores…" />,
    );

    expect(html).toContain('role="status"');
    expect(html).toContain("Cargando contenedores…");
  });

  it("renders nothing when hidden", () => {
    const html = renderToStaticMarkup(<LoadingOverlay show={false} />);

    expect(html).toBe("");
  });
});
