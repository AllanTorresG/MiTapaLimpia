import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HeaderTitle from "./HeaderTitle";

describe("HeaderTitle", () => {
  it("renders the local SEO h1", () => {
    const html = renderToStaticMarkup(<HeaderTitle />);

    expect(html).toContain("<h1");
    expect(html).toContain("Contenedores de basura en Tapachula");
  });
});
