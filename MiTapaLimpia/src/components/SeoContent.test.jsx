import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SeoContent from "./SeoContent";
import { FAQ_ITEMS } from "../seo/faqItems.js";

describe("SeoContent", () => {
  const html = renderToStaticMarkup(<SeoContent />);

  it("renders the three section headings", () => {
    expect(html).toContain("Acerca de MiTapaLimpia");
    expect(html).toContain("¿Cómo funciona?");
    expect(html).toContain("Preguntas frecuentes");
  });

  it("renders all five FAQ questions and answers", () => {
    expect(FAQ_ITEMS).toHaveLength(5);
    for (const item of FAQ_ITEMS) {
      expect(html).toContain(item.question);
      expect(html).toContain(item.answer);
    }
  });

  it("mentions Tapachula in the intro", () => {
    expect(html).toContain("Tapachula");
    expect(html).toContain("Chiapas");
  });
});
