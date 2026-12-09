# SEO Foundation Design — MiTapaLimpia

**Date:** 2026-12-07
**Status:** Approved (design gate passed with "procede")
**Path:** Static build-time SEO foundation (Opción 1)

## Goal

Make MiTapaLimpia discoverable via Google local search, shareable with proper
previews on social/WhatsApp, and branded consistently — while staying on
Render static hosting with a React SPA (no SSR, no runtime Node).

## Context & Decisions (from brainstorming)

| Question | Decision |
| --- | --- |
| SEO objective | D — local search + social previews + brand |
| Hosting | Render static site (build-time only) |
| Architecture | Opción 1: static meta/crawl files + React-rendered content; no prerender step |
| Canonical/OG URL | `https://mitapalimpia.com` (domain not yet connected; will be) |
| On-page content | C — compact `<h1>` in header + collapsible FAQ/about section below the map |

## Current State (audit)

- `MiTapaLimpia/index.html`: `lang="en"`, title "Mi Tapa Limpia", no
  description/canonical/OG/Twitter/JSON-LD; favicon declared as
  `image/svg+xml` but is a 1.2 MB PNG; no `robots.txt`/`sitemap.xml`.
- No `<h1>` anywhere; only `<h2>`s in modals/panels. Content is Spanish but
  `lang="en"`.
- SPA single URL; map/marker content is client-rendered Leaflet (weak text
  signal). Disclaimer modal blocks first paint but text is in DOM.
- Assets: `public/img/logo_large.png` (1333×264), `logo.png` (1234×595),
  `favicon.png` (1254×1254, 1.2 MB). No OG image.
- Pending working-tree change in `index.html`: removal of duplicate
  `/src/style.css` link (user-approved; rides in the SEO commit).

## Architecture

### 1. `MiTapaLimpia/index.html` (static, shipped as-is)

- `<html lang="es">`.
- Title: `Contenedores de basura en Tapachula | MiTapaLimpia`.
- `meta name="description"`: `Encuentra en el mapa contenedores de basura,
  sitios de recolección y rutas del camión en Tapachula, Chiapas. Reporta y
  verifica puntos con tu comunidad.`
- `<link rel="canonical" href="https://mitapalimpia.com/">`.
- `<meta name="robots" content="index, follow">`.
- Open Graph: `og:type=website`, `og:site_name=MiTapaLimpia`,
  `og:locale=es_MX`, `og:url=https://mitapalimpia.com/`,
  `og:title`, `og:description`, `og:image=https://mitapalimpia.com/img/og-image.png`
  (+ `og:image:width=1200`, `og:image:height=630`, `og:image:alt`).
- Twitter: `twitter:card=summary_large_image`, `twitter:title`,
  `twitter:description`, `twitter:image` (same absolute URLs).
- `<meta name="theme-color" content="#10b981">` (emerald-500, brand green).
- Favicon: `<link rel="icon" type="image/png" href="/favicon-512.png">`,
  `<link rel="apple-touch-icon" href="/apple-touch-icon.png">` (replaces the
  mistyped 1.2 MB `favicon.png` reference; old file kept for compatibility).
- `preconnect` to the API origin (`https://mitapalimpiaback.onrender.com`) and
  to `https://a.tile.openstreetmap.org`.
- JSON-LD `<script type="application/ld+json">` with a `@graph`:
  - `WebApplication` — name "MiTapaLimpia", url, applicationCategory
    "UtilitiesApplication", operatingSystem "Web", offers (price 0,
    priceCurrency "MXN").
  - `Organization` — name, url, logo (`https://mitapalimpia.com/img/logo.png`).
  - `WebSite` — name, url.
  - `FAQPage` — `mainEntity` questions **verbatim identical** to the visible
    FAQ in `SeoContent`.

### 2. Crawl files (`MiTapaLimpia/public/`)

- `robots.txt`:
  ```
  User-agent: *
  Allow: /

  Sitemap: https://mitapalimpia.com/sitemap.xml
  ```
- `sitemap.xml`: single `<url>` entry for `https://mitapalimpia.com/` with
  `<changefreq>weekly</changefreq>` and `<priority>1.0</priority>`.

### 3. Social image asset

- Generate `MiTapaLimpia/public/img/og-image.png`, **1200×630**:
  emerald background, `logo_large.png` centered, text
  "Contenedores de basura en Tapachula" below. Generated once with a script
  (System.Drawing) and committed as a static asset; no runtime generation.
- Generate `MiTapaLimpia/public/favicon-512.png` (512×512, downscaled from
  `favicon.png`) and `MiTapaLimpia/public/apple-touch-icon.png` (180×180).

### 4. On-page content (React)

- **Header** (`src/App.jsx`): logo `<img>` keeps visual role; its `alt` becomes
  "MiTapaLimpia — contenedores de basura en Tapachula". Next to the logo, a
  compact `<h1>` "Contenedores de basura en Tapachula"
  (`text-sm sm:text-base lg:text-lg font-semibold text-emerald-800`,
  visible on all breakpoints, wraps gracefully).
- **New component** `src/components/SeoContent.jsx`: renders a
  `<section>` placed after the map/app block inside the root div. Contains:
  - `<details>` (closed by default) with `<summary>` "Acerca de
    MiTapaLimpia ▾".
  - `<h2>Acerca de MiTapaLimpia</h2>` + intro paragraph (Tapachula, Chiapas,
    mapa comunitario, contenedores, sitios de recolección, reportes).
  - `<h2>¿Cómo funciona?</h2>` + 3 short steps (explorar mapa, verificar o
    reportar, agregar ubicaciones).
  - `<h2>Preguntas frecuentes</h2>` + 5 `<details>` items:
    1. ¿Dónde puedo tirar basura en Tapachula?
    2. ¿Qué son los sitios de recolección?
    3. ¿Cómo reporto un contenedor nuevo o dañado?
    4. ¿Cuándo pasa el camión de basura en mi colonia?
    5. ¿MiTapaLimpia es una página oficial del gobierno?
  - FAQ answers mention Tapachula/Chiapas naturally; Q5 repeats the
    "no relacionado con el gobierno municipal" disclaimer.
- All FAQ question/answer strings live in a single exported constant
  `FAQ_ITEMS` in `SeoContent.jsx`; the static JSON-LD in `index.html` mirrors
  it (kept in sync manually this iteration; the meta test enforces that every
  question appears in both places).

### 5. Layout impact

- Root div keeps the existing map viewport behavior; the `<details>` block is
  rendered **after** the app block. When collapsed it adds only a thin bar;
  when expanded the page scrolls vertically. Mobile keeps the full-screen map
  while collapsed (existing `h-dvh`/`overflow-hidden` behavior preserved for
  the app block; the root becomes scrollable so the expanded section is
  reachable).

## Error handling / edge cases

- `og:image` on a domain that does not resolve yet: acceptable; previews only
  matter once the domain is live. Rollout note below.
- `FAQPage` drift from visible content: enforced by the meta test asserting
  every FAQ question appears in both `index.html` JSON-LD and `SeoContent`.
- Tailwind class scanning: `SeoContent.jsx` lives in `src/`, scanned by
  Tailwind v4 automatically.

## Testing (TDD)

- `MiTapaLimpia/src/seo/meta.test.js` (node env, `fs`):
  - reads `index.html`; asserts `lang="es"`, title, description, canonical,
    robots, OG (type/site_name/locale/url/title/description/image), Twitter
    card/title/image, theme-color, favicon type `image/png`, JSON-LD parses
    and contains `WebApplication`, `Organization`, `WebSite`, `FAQPage` with 5
    `Question` entities.
  - reads `public/robots.txt` (Allow + Sitemap line) and
    `public/sitemap.xml` (contains `https://mitapalimpia.com/`).
  - asserts every FAQ question string appears in both the JSON-LD and the
    `SeoContent` source.
- `MiTapaLimpia/src/components/SeoContent.test.jsx` (`renderToStaticMarkup`):
  asserts the three `<h2>` headings, the 5 questions from `FAQ_ITEMS`, and
  that the intro mentions "Tapachula".
- `MiTapaLimpia/src/components/HeaderTitle.jsx` — new pure component exporting
  the header `<h1>` text (used by `App.jsx`; `App.jsx` itself is not unit-
  tested because it requires map context). `HeaderTitle.test.jsx` asserts via
  `renderToStaticMarkup` that the `<h1>` reads "Contenedores de basura en
  Tapachula".

## Verification

- `npm --prefix MiTapaLimpia run lint` → 0 problems.
- `npm --prefix MiTapaLimpia run test` → all pass.
- `npm --prefix MiTapaLimpia run build` → `dist/index.html` contains the meta
  tags; `dist/robots.txt`, `dist/sitemap.xml`, `dist/img/og-image.png`,
  `dist/favicon-512.png`, `dist/apple-touch-icon.png` exist.
- `agent-browser` screenshots: header with H1, collapsed bar, expanded FAQ.
- Post-deploy (human): connect `mitapalimpia.com` on Render **before**
  submitting the sitemap; then Search Console (verify domain, submit
  `https://mitapalimpia.com/sitemap.xml`), Google Rich Results Test on the
  FAQ JSON-LD, Facebook/WhatsApp sharing debugger.

## Rollout & risks

- Deploy: normal Render static build; no env changes.
- **Risk (accepted):** canonical/OG/sitemap point to `mitapalimpia.com` before
  the domain resolves. If the site gets indexed via the Render URL in the
  meantime, rankings may be delayed. Mitigation: connect the domain before
  submitting the sitemap.
- The pending `index.html` working-tree change (remove duplicate
  `/src/style.css` link) is included in the SEO `index.html` commit.

## Out of scope

- Per-neighborhood static pages (`/tapachula/centro`) — phase 2.
- Prerender/SSR of the app shell.
- Backend/API SEO, analytics, Search Console verification (human task).
- Fixing pre-existing lint errors (separate plan `2026-12-07-pending-fixes.md`).
