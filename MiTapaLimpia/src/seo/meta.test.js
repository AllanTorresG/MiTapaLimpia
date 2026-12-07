import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { FAQ_ITEMS } from "../components/SeoContent.jsx";

const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const robots = readFileSync(
  new URL("../../public/robots.txt", import.meta.url),
  "utf8",
);
const sitemap = readFileSync(
  new URL("../../public/sitemap.xml", import.meta.url),
  "utf8",
);

describe("index.html SEO head", () => {
  it("declares Spanish language and local title", () => {
    expect(html).toContain('<html lang="es">');
    expect(html).toContain(
      "<title>Contenedores de basura en Tapachula | MiTapaLimpia</title>",
    );
  });

  it("has description, robots and canonical", () => {
    expect(html).toContain('name="description"');
    expect(html).toContain("Tapachula, Chiapas");
    expect(html).toContain('name="robots" content="index, follow"');
    expect(html).toContain(
      '<link rel="canonical" href="https://mitapalimpia.com/" />',
    );
  });

  it("has Open Graph tags with absolute URLs", () => {
    expect(html).toContain('property="og:type" content="website"');
    expect(html).toContain('property="og:site_name" content="MiTapaLimpia"');
    expect(html).toContain('property="og:locale" content="es_MX"');
    expect(html).toContain(
      'property="og:url" content="https://mitapalimpia.com/"',
    );
    expect(html).toContain(
      'property="og:image" content="https://mitapalimpia.com/img/og-image.png"',
    );
  });

  it("has Twitter card tags", () => {
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain('name="twitter:title"');
    expect(html).toContain('name="twitter:description"');
    expect(html).toContain(
      'name="twitter:image" content="https://mitapalimpia.com/img/og-image.png"',
    );
  });

  it("fixes favicon type and adds touch icon", () => {
    expect(html).toContain(
      'rel="icon" type="image/png" href="/favicon-512.png"',
    );
    expect(html).toContain(
      'rel="apple-touch-icon" href="/apple-touch-icon.png"',
    );
    expect(html).toContain('name="theme-color" content="#10b981"');
  });

  it("preconnects to the API and tile hosts", () => {
    expect(html).toContain('href="https://mitapalimpiaback.onrender.com"');
    expect(html).toContain('href="https://a.tile.openstreetmap.org"');
  });

  it("embeds valid JSON-LD with the four graph nodes", () => {
    const match = html.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
    );
    expect(match).not.toBeNull();
    const data = JSON.parse(match[1]);
    const graph = data["@graph"];
    expect(graph.map((node) => node["@type"])).toEqual([
      "WebApplication",
      "Organization",
      "WebSite",
      "FAQPage",
    ]);
  });

  it("keeps FAQPage JSON-LD in sync with the visible FAQ", () => {
    const match = html.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
    );
    const raw = match[1];
    const faq = JSON.parse(raw)["@graph"].find(
      (n) => n["@type"] === "FAQPage",
    );
    expect(faq.mainEntity).toHaveLength(5);
    for (const item of FAQ_ITEMS) {
      expect(raw).toContain(item.question);
      expect(raw).toContain(item.answer);
    }
  });
});

describe("crawl files", () => {
  it("robots.txt allows all and points to the sitemap", () => {
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Sitemap: https://mitapalimpia.com/sitemap.xml");
  });

  it("sitemap.xml lists the site root", () => {
    expect(sitemap).toContain("<loc>https://mitapalimpia.com/</loc>");
  });
});
