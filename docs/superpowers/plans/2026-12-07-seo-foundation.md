# SEO Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add build-time SEO to the MiTapaLimpia SPA: static meta/OG/Twitter/JSON-LD, robots.txt + sitemap.xml, social/favicon assets, and Spanish on-page content (compact H1 + collapsible FAQ section).

**Architecture:** Static-only changes on Render: all crawler-facing metadata lives in `index.html` and `public/`; user-facing SEO content is React-rendered (`HeaderTitle`, `SeoContent`) below/inside the existing map layout. No SSR, no router, no build pipeline changes.

**Tech Stack:** React 19 + Vite 8 + Tailwind v4; Vitest 5 (node env) with `renderToStaticMarkup`; System.Drawing (PowerShell) for image generation.

**Spec:** `docs/superpowers/specs/2026-12-07-seo-foundation-design.md`

## Global Constraints

- Site URL everywhere (canonical, OG, sitemap, robots, JSON-LD): `https://mitapalimpia.com`.
- API origin for preconnect: `https://mitapalimpiaback.onrender.com`.
- OSM tile preconnect host: `https://a.tile.openstreetmap.org`.
- Brand green / theme-color: `#10b981`.
- All user-facing copy in Spanish (es-MX). No emojis in code or copy.
- No code comments in new code.
- Tests: colocated `*.test.jsx` / `*.test.js`, vitest node env, `renderToStaticMarkup` for components.
- Commands: `npm --prefix MiTapaLimpia run test`, `npm --prefix MiTapaLimpia run lint`, `npm --prefix MiTapaLimpia run build`.
- Never stage/commit `.harness/`, `AGENTS.md`, `RTK.md`, `CLAUDE.local.md`, harness skill links. Commits only with explicit human approval (messages below pre-agreed).
- The working tree already contains an approved pending change in `MiTapaLimpia/index.html` (removal of the duplicate `/src/style.css` link). Task 3 rewrites this file and commits that change together with the SEO head.

---

### Task 1: HeaderTitle component

**Files:**
- Create: `MiTapaLimpia/src/components/HeaderTitle.jsx`
- Test: `MiTapaLimpia/src/components/HeaderTitle.test.jsx`

**Interfaces:**
- Consumes: nothing.
- Produces: default export `HeaderTitle` — a propless component rendering `<h1>Contenedores de basura en Tapachula</h1>`. Task 5 imports it in `App.jsx`.

- [ ] **Step 1: Write the failing test**

Create `MiTapaLimpia/src/components/HeaderTitle.test.jsx`:

```jsx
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm --prefix MiTapaLimpia run test -- HeaderTitle`
Expected: FAIL — cannot resolve `./HeaderTitle`.

- [ ] **Step 3: Write minimal implementation**

Create `MiTapaLimpia/src/components/HeaderTitle.jsx`:

```jsx
export default function HeaderTitle() {
  return (
    <h1 className="ml-3 text-sm font-semibold leading-tight text-emerald-800 sm:text-base lg:text-lg">
      Contenedores de basura en Tapachula
    </h1>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm --prefix MiTapaLimpia run test -- HeaderTitle`
Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add MiTapaLimpia/src/components/HeaderTitle.jsx MiTapaLimpia/src/components/HeaderTitle.test.jsx
git commit -m "Add SEO header title component"
```

---

### Task 2: SeoContent component (about + how it works + FAQ)

**Files:**
- Create: `MiTapaLimpia/src/components/SeoContent.jsx`
- Test: `MiTapaLimpia/src/components/SeoContent.test.jsx`

**Interfaces:**
- Consumes: nothing.
- Produces: default export `SeoContent` (propless section) and named export `FAQ_ITEMS` — array of `{ question, answer }` with exactly 5 items. Task 3's `meta.test.js` imports `FAQ_ITEMS` to assert JSON-LD sync; Task 5 renders `<SeoContent />` in `App.jsx`.

- [ ] **Step 1: Write the failing test**

Create `MiTapaLimpia/src/components/SeoContent.test.jsx`:

```jsx
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SeoContent, { FAQ_ITEMS } from "./SeoContent";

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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm --prefix MiTapaLimpia run test -- SeoContent`
Expected: FAIL — cannot resolve `./SeoContent`.

- [ ] **Step 3: Write minimal implementation**

Create `MiTapaLimpia/src/components/SeoContent.jsx`:

```jsx
export const FAQ_ITEMS = [
  {
    question: "¿Dónde puedo tirar basura en Tapachula?",
    answer:
      "Consulta el mapa de MiTapaLimpia: muestra los contenedores de basura públicos y los sitios de recolección en Tapachula, Chiapas. También puedes ver los puntos cercanos a tu ubicación.",
  },
  {
    question: "¿Qué son los sitios de recolección?",
    answer:
      "Son puntos de acopio donde los tricicleros recogen residuos en Tapachula. En el mapa aparecen con su propio icono y su uso puede tener un costo.",
  },
  {
    question: "¿Cómo reporto un contenedor nuevo o dañado?",
    answer:
      "Usa el botón de agregar ubicación en el mapa para proponer un contenedor nuevo, o reporta el daño de un contenedor existente. La comunidad verifica cada reporte.",
  },
  {
    question: "¿Cuándo pasa el camión de basura en mi colonia?",
    answer:
      "Los vecinos reportan el paso del camión de recolección por colonia. Revisa la información de ruta de recolección de tu colonia para ver el día y horario aproximado.",
  },
  {
    question: "¿MiTapaLimpia es una página oficial del gobierno?",
    answer:
      "No. MiTapaLimpia es un proyecto vecinal comunitario y no tiene relación con el gobierno municipal de Tapachula.",
  },
];

export default function SeoContent() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
      <details className="group rounded-xl border border-emerald-200 bg-white/80 shadow-sm">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-emerald-800 sm:text-base">
          Acerca de MiTapaLimpia
        </summary>
        <div className="space-y-6 px-4 pb-6 text-sm text-gray-700 sm:text-base">
          <div>
            <h2 className="mb-2 text-lg font-bold text-emerald-900">
              Acerca de MiTapaLimpia
            </h2>
            <p>
              MiTapaLimpia es un mapa comunitario para encontrar contenedores
              de basura y sitios de recolección en Tapachula, Chiapas. Explora
              los puntos cercanos, consulta las rutas del camión de basura y
              ayuda a mantener la información actualizada entre todos los
              vecinos.
            </p>
          </div>
          <div>
            <h2 className="mb-2 text-lg font-bold text-emerald-900">
              ¿Cómo funciona?
            </h2>
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                Explora el mapa y localiza los contenedores y sitios de
                recolección de tu colonia.
              </li>
              <li>
                Verifica que un contenedor siga en su lugar o reporta si está
                dañado o ausente.
              </li>
              <li>
                Propón nuevas ubicaciones y reporta el paso del camión de
                basura para ayudar a la comunidad.
              </li>
            </ol>
          </div>
          <div>
            <h2 className="mb-2 text-lg font-bold text-emerald-900">
              Preguntas frecuentes
            </h2>
            <div className="space-y-2">
              {FAQ_ITEMS.map((item) => (
                <details
                  key={item.question}
                  className="rounded-lg border border-emerald-100 bg-emerald-50/50 px-3 py-2"
                >
                  <summary className="cursor-pointer list-none font-medium text-emerald-900">
                    {item.question}
                  </summary>
                  <p className="mt-1 text-gray-700">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </details>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm --prefix MiTapaLimpia run test -- SeoContent`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add MiTapaLimpia/src/components/SeoContent.jsx MiTapaLimpia/src/components/SeoContent.test.jsx
git commit -m "Add SEO about and FAQ content section"
```

---

### Task 3: Static meta — index.html, robots.txt, sitemap.xml (+ meta tests)

**Files:**
- Create: `MiTapaLimpia/src/seo/meta.test.js`
- Modify: `MiTapaLimpia/index.html` (full rewrite of `<head>`; keeps `<body>` unchanged; includes the already-pending removal of the `/src/style.css` link)
- Create: `MiTapaLimpia/public/robots.txt`
- Create: `MiTapaLimpia/public/sitemap.xml`

**Interfaces:**
- Consumes: `FAQ_ITEMS` from `src/components/SeoContent.jsx` (Task 2).
- Produces: static head contract asserted by tests: `lang="es"`, exact title, description, canonical/OG/Twitter at `https://mitapalimpia.com`, `theme-color #10b981`, favicon `type="image/png" href="/favicon-512.png"`, JSON-LD `@graph` with `WebApplication`, `Organization`, `WebSite`, `FAQPage` (5 questions verbatim from `FAQ_ITEMS`), preconnect to `https://mitapalimpiaback.onrender.com` and `https://a.tile.openstreetmap.org`.

- [ ] **Step 1: Write the failing test**

Create `MiTapaLimpia/src/seo/meta.test.js`:

```js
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
    expect(html).toContain('<link rel="canonical" href="https://mitapalimpia.com/" />');
  });

  it("has Open Graph tags with absolute URLs", () => {
    expect(html).toContain('property="og:type" content="website"');
    expect(html).toContain('property="og:site_name" content="MiTapaLimpia"');
    expect(html).toContain('property="og:locale" content="es_MX"');
    expect(html).toContain('property="og:url" content="https://mitapalimpia.com/"');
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
    expect(html).toContain('rel="icon" type="image/png" href="/favicon-512.png"');
    expect(html).toContain('rel="apple-touch-icon" href="/apple-touch-icon.png"');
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
    const faq = JSON.parse(raw)["@graph"].find((n) => n["@type"] === "FAQPage");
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm --prefix MiTapaLimpia run test -- meta`
Expected: FAIL — `public/robots.txt` / `public/sitemap.xml` do not exist (ENOENT) and head assertions fail.

- [ ] **Step 3: Create robots.txt**

Create `MiTapaLimpia/public/robots.txt`:

```
User-agent: *
Allow: /

Sitemap: https://mitapalimpia.com/sitemap.xml
```

- [ ] **Step 4: Create sitemap.xml**

Create `MiTapaLimpia/public/sitemap.xml`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://mitapalimpia.com/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
```

- [ ] **Step 5: Rewrite index.html**

Replace the entire content of `MiTapaLimpia/index.html` with:

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon-512.png" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Contenedores de basura en Tapachula | MiTapaLimpia</title>
    <meta
      name="description"
      content="Encuentra en el mapa contenedores de basura, sitios de recolección y rutas del camión en Tapachula, Chiapas. Reporta y verifica puntos con tu comunidad."
    />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="https://mitapalimpia.com/" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="MiTapaLimpia" />
    <meta property="og:locale" content="es_MX" />
    <meta property="og:url" content="https://mitapalimpia.com/" />
    <meta
      property="og:title"
      content="Contenedores de basura en Tapachula | MiTapaLimpia"
    />
    <meta
      property="og:description"
      content="Encuentra en el mapa contenedores de basura, sitios de recolección y rutas del camión en Tapachula, Chiapas. Reporta y verifica puntos con tu comunidad."
    />
    <meta
      property="og:image"
      content="https://mitapalimpia.com/img/og-image.png"
    />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta
      property="og:image:alt"
      content="MiTapaLimpia — contenedores de basura en Tapachula"
    />
    <meta name="twitter:card" content="summary_large_image" />
    <meta
      name="twitter:title"
      content="Contenedores de basura en Tapachula | MiTapaLimpia"
    />
    <meta
      name="twitter:description"
      content="Encuentra en el mapa contenedores de basura, sitios de recolección y rutas del camión en Tapachula, Chiapas. Reporta y verifica puntos con tu comunidad."
    />
    <meta
      name="twitter:image"
      content="https://mitapalimpia.com/img/og-image.png"
    />
    <meta name="theme-color" content="#10b981" />
    <link rel="preconnect" href="https://mitapalimpiaback.onrender.com" />
    <link rel="preconnect" href="https://a.tile.openstreetmap.org" />
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebApplication",
            "name": "MiTapaLimpia",
            "url": "https://mitapalimpia.com/",
            "applicationCategory": "UtilitiesApplication",
            "operatingSystem": "Web",
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "MXN"
            }
          },
          {
            "@type": "Organization",
            "name": "MiTapaLimpia",
            "url": "https://mitapalimpia.com/",
            "logo": "https://mitapalimpia.com/img/logo.png",
            "areaServed": {
              "@type": "City",
              "name": "Tapachula"
            }
          },
          {
            "@type": "WebSite",
            "name": "MiTapaLimpia",
            "url": "https://mitapalimpia.com/"
          },
          {
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "¿Dónde puedo tirar basura en Tapachula?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Consulta el mapa de MiTapaLimpia: muestra los contenedores de basura públicos y los sitios de recolección en Tapachula, Chiapas. También puedes ver los puntos cercanos a tu ubicación."
                }
              },
              {
                "@type": "Question",
                "name": "¿Qué son los sitios de recolección?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Son puntos de acopio donde los tricicleros recogen residuos en Tapachula. En el mapa aparecen con su propio icono y su uso puede tener un costo."
                }
              },
              {
                "@type": "Question",
                "name": "¿Cómo reporto un contenedor nuevo o dañado?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usa el botón de agregar ubicación en el mapa para proponer un contenedor nuevo, o reporta el daño de un contenedor existente. La comunidad verifica cada reporte."
                }
              },
              {
                "@type": "Question",
                "name": "¿Cuándo pasa el camión de basura en mi colonia?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Los vecinos reportan el paso del camión de recolección por colonia. Revisa la información de ruta de recolección de tu colonia para ver el día y horario aproximado."
                }
              },
              {
                "@type": "Question",
                "name": "¿MiTapaLimpia es una página oficial del gobierno?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "No. MiTapaLimpia es un proyecto vecinal comunitario y no tiene relación con el gobierno municipal de Tapachula."
                }
              }
            ]
          }
        ]
      }
    </script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

Note: the JSON-LD question/answer strings above MUST be byte-identical to `FAQ_ITEMS` in `src/components/SeoContent.jsx` (the sync test enforces this).

- [ ] **Step 6: Run test to verify it passes**

Run: `npm --prefix MiTapaLimpia run test`
Expected: PASS — all tests including the 10 new meta tests.

- [ ] **Step 7: Commit**

```bash
git add MiTapaLimpia/index.html MiTapaLimpia/public/robots.txt MiTapaLimpia/public/sitemap.xml MiTapaLimpia/src/seo/meta.test.js
git commit -m "Add SEO meta tags, robots.txt and sitemap"
```

---

### Task 4: Image assets (og-image, favicon-512, apple-touch-icon)

**Files:**
- Create: `MiTapaLimpia/public/img/og-image.png` (1200×630)
- Create: `MiTapaLimpia/public/favicon-512.png` (512×512)
- Create: `MiTapaLimpia/public/apple-touch-icon.png` (180×180)

**Interfaces:**
- Consumes: `MiTapaLimpia/public/img/logo_large.png` and `MiTapaLimpia/public/favicon.png` (existing).
- Produces: static assets referenced by `index.html` (Task 3) at `/img/og-image.png`, `/favicon-512.png`, `/apple-touch-icon.png`.

- [ ] **Step 1: Generate the three PNGs with System.Drawing**

Run this PowerShell (single command):

```powershell
Add-Type -AssemblyName System.Drawing; $root = "D:\Users\Allan Torres\Documents\Proyectos programacion\MiTapaLimpia\MiTapaLimpia\public"; $bmp = New-Object System.Drawing.Bitmap(1200, 630); $g = [System.Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic; $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias; $g.Clear([System.Drawing.Color]::FromArgb(255, 16, 185, 129)); $logo = [System.Drawing.Image]::FromFile("$root\img\logo_large.png"); $logoW = 840; $logoH = [int]($logoW * $logo.Height / $logo.Width); $g.DrawImage($logo, [int](($bmp.Width - $logoW) / 2), 90, $logoW, $logoH); $logo.Dispose(); $font = New-Object System.Drawing.Font("Segoe UI", 52, [System.Drawing.FontStyle]::Bold); $format = New-Object System.Drawing.StringFormat; $format.Alignment = "Center"; $rect = New-Object System.Drawing.RectangleF(0, 430, 1200, 160); $g.DrawString("Contenedores de basura en Tapachula", $font, [System.Drawing.Brushes]::White, $rect, $format); $bmp.Save("$root\img\og-image.png", [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose(); $src = [System.Drawing.Image]::FromFile("$root\favicon.png"); foreach ($size in @(512, 180)) { $out = New-Object System.Drawing.Bitmap($size, $size); $og = [System.Drawing.Graphics]::FromImage($out); $og.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic; $og.DrawImage($src, 0, 0, $size, $size); if ($size -eq 512) { $out.Save("$root\favicon-512.png", [System.Drawing.Imaging.ImageFormat]::Png) } else { $out.Save("$root\apple-touch-icon.png", [System.Drawing.Imaging.ImageFormat]::Png) }; $og.Dispose(); $out.Dispose() }; $src.Dispose()
```

- [ ] **Step 2: Verify dimensions and size**

Run:

```powershell
Add-Type -AssemblyName System.Drawing; Get-ChildItem "MiTapaLimpia\public\img\og-image.png","MiTapaLimpia\public\favicon-512.png","MiTapaLimpia\public\apple-touch-icon.png" | ForEach-Object { $img=[System.Drawing.Image]::FromFile($_.FullName); "{0}: {1}x{2} ({3} KB)" -f $_.Name,$img.Width,$img.Height,[math]::Round($_.Length/1KB,1); $img.Dispose() }
```

Expected: `og-image.png: 1200x630`, `favicon-512.png: 512x512`, `apple-touch-icon.png: 180x180`; each well under 400 KB.

- [ ] **Step 3: Visual check of og-image**

Open `MiTapaLimpia/public/img/og-image.png` with the read tool (image preview) and confirm: emerald background, logo centered, white readable text "Contenedores de basura en Tapachula" without clipping.

- [ ] **Step 4: Commit**

```bash
git add MiTapaLimpia/public/img/og-image.png MiTapaLimpia/public/favicon-512.png MiTapaLimpia/public/apple-touch-icon.png
git commit -m "Add SEO and favicon image assets"
```

---

### Task 5: Integrate into App layout + full verification + screenshots

**Files:**
- Modify: `MiTapaLimpia/src/App.jsx`

**Interfaces:**
- Consumes: `HeaderTitle` (Task 1), `SeoContent` (Task 2).
- Produces: final page: header with logo + H1, map block at viewport height, SEO section below, page scrollable.

- [ ] **Step 1: Add imports**

In `MiTapaLimpia/src/App.jsx`, after the line `import LoadingOverlay from "./components/LoadingOverlay.jsx";` add:

```jsx
import HeaderTitle from "./components/HeaderTitle.jsx";
import SeoContent from "./components/SeoContent.jsx";
```

- [ ] **Step 2: Make the root scrollable and wrap the app block**

Replace:

```jsx
    <div className="flex h-dvh flex-col overflow-hidden bg-gradient-to-br from-emerald-50 to-green-100 pb-[env(safe-area-inset-bottom)] lg:h-auto lg:min-h-screen lg:overflow-visible">
      {showDisclaimer && <DisclaimerModal onClose={handleCloseDisclaimer} />}
      <header
```

with:

```jsx
    <div className="flex min-h-dvh flex-col bg-gradient-to-br from-emerald-50 to-green-100 pb-[env(safe-area-inset-bottom)] lg:min-h-screen">
      {showDisclaimer && <DisclaimerModal onClose={handleCloseDisclaimer} />}
      <div className="flex h-dvh flex-col lg:h-auto">
      <header
```

Replace:

```jsx
      </main>
      <AddLocationModal
```

with:

```jsx
      </main>
      </div>
      <SeoContent />
      <AddLocationModal
```

- [ ] **Step 3: Put the H1 in the header next to the logo**

Replace:

```jsx
            <div className="flex items-center">
              <img
                src="./img/logo_large.png"
                alt="MiTapaLimpia Logo"
                className="h-9 sm:h-14 lg:h-20 w-auto"
              />
            </div>
```

with:

```jsx
            <div className="flex items-center">
              <img
                src="./img/logo_large.png"
                alt="MiTapaLimpia — contenedores de basura en Tapachula"
                className="h-9 sm:h-14 lg:h-20 w-auto"
              />
              <HeaderTitle />
            </div>
```

- [ ] **Step 4: Run lint and tests**

Run: `npm --prefix MiTapaLimpia run lint`
Expected: no new errors (pre-existing errors in ContainerPopup/InfoPanel/TruckSightingModal may remain; do not fix them here).

Run: `npm --prefix MiTapaLimpia run test`
Expected: all tests PASS.

- [ ] **Step 5: Build and inspect dist**

Run: `npm --prefix MiTapaLimpia run build`
Expected: build succeeds.

Run:

```powershell
Select-String -Path "MiTapaLimpia\dist\index.html" -Pattern "og:image","canonical","ld\+json" | ForEach-Object { $_.Line.Substring(0, [Math]::Min(120, $_.Line.Length)) }
Test-Path "MiTapaLimpia\dist\robots.txt","MiTapaLimpia\dist\sitemap.xml","MiTapaLimpia\dist\img\og-image.png","MiTapaLimpia\dist\favicon-512.png","MiTapaLimpia\dist\apple-touch-icon.png"
```

Expected: meta lines found; all five `Test-Path` results `True`.

- [ ] **Step 6: Screenshots (dev server + agent-browser)**

Start dev server in background: `npm --prefix MiTapaLimpia run dev` (port 5174). Use the `agent-browser` skill to open `http://localhost:5174` and capture:

1. Desktop (1280×800): header with logo + H1 "Contenedores de basura en Tapachula".
2. Desktop: scroll to bottom, click "Acerca de MiTapaLimpia" to expand, screenshot the open section with the three `<h2>` blocks.
3. Desktop: expand one FAQ question and screenshot.
4. Mobile viewport (iPhone 14, 390×844): header with H1 + collapsed bar visible below the map.
5. Mobile: FAQ section expanded.

Send each screenshot to the user as progress. Close the browser and stop the dev server when done.

- [ ] **Step 7: Commit**

```bash
git add MiTapaLimpia/src/App.jsx
git commit -m "Integrate SEO content into app layout"
```

---

## Post-implementation (human tasks, not in this plan)

- Connect `mitapalimpia.com` on Render BEFORE submitting the sitemap.
- Google Search Console: verify domain, submit `https://mitapalimpia.com/sitemap.xml`.
- Validate FAQ rich results with Google Rich Results Test; previews with Facebook Sharing Debugger / WhatsApp.
- Optional follow-up: remove `console.log(import.meta.env)` from `src/services/containerService.js` (tracked in `docs/superpowers/plans/2026-12-07-pending-fixes.md`).
