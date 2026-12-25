# Design Specification: `michaelrygiel.com` Live App Showcase Redesign

**Date:** 2026-12-25  
**Owner:** Michael Rygiel  
**Status:** Approved (Live App Showcase locked in; CloudOps removed)

---

## 1. Intent & Why

The current live site at `michaelrygiel.com` is an outdated Gatsby starter tutorial layout (centered circle headshot, three basic links, outdated Boulder/ChromeOS role, and live React hydration errors `#425`/`#418`/`#423`). Meanwhile, Michael has moved to New York as a Forward Deployed Engineer at Google Cloud and shipped several active public web apps on Cloudflare (`fantasycocaptain.com`, `howlonghasitbeensince.com`, `rlgdle.com`).

The goal of this redesign is to turn `michaelrygiel.com` into a fast, modern, memorable personal home that:
- Makes it immediately obvious **who Michael is and what he does** within a single `390×780` mobile viewport **without scrolling**.
- Markets him effectively to recruiters, founders, engineering peers, and enterprise customers by **showing live interactive slices of his real shipped apps** rather than generic resume text.
- Maintains strict **work-privacy boundaries** (only public LinkedIn / public docs / public press info; zero confidential internal metrics or non-public tooling claims).
- Reads like a real human engineer — **zero AI-writing tells** (no em-dash spam, no buzzword triads, no template clichés).

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Visual & Interactive Direction:** Build the tournament-winning **Live App Showcase** design (`9.13/10`, Top-3 across all 6 reviewer personas, `#1` in Mobile First-Glance and Self-Marketing), refined for a symmetrical **2×2 grid** of Michael's **4 verified public builds**.
- **Zero-Scroll 390×780 Mobile First-Glance:** On initial mobile load without scrolling, display headshot, full name, role + company + city (`Forward Deployed Engineer · Google Cloud · New York, NY`), concise human bio, tappable `LinkedIn` / `GitHub` / `Email` buttons, compact career trust strip, and the top interactive build card (`Fantasy Co-Captain`) visibly anchored above the fold.
- **Real Open-Source Framework & UI Stack:** Replace aging Gatsby with a modern GitHub open-source framework and UI libraries (**Astro + React Islands + Tailwind CSS v4 + Motion + Lucide Icons**), outputting static assets cleanly to Cloudflare Workers.
- **Single-File Content Maintenance + Templates:** Centralize all bio, project, experience, education, and link data in one typed data file (`src/data/site.ts`), backed by a repo-level `AGENTS.md` and copy-pasteable update templates (`docs/templates/`) so future edits by Michael or any coding agent take minutes and stay on-brand.
- **Full HTTPS, Security Headers, SEO & WCAG 2.2 AA Accessibility:** Ship strict response headers (`public/_headers`), harden Cloudflare zone TLS/HTTPS settings (`Min TLS 1.2`, HSTS, `www` → apex canonical 301 redirect), full OpenGraph/Twitter/`JSON-LD`/`sitemap.xml`/`robots.txt` SEO, and verified WCAG 2.2 AA accessibility.
- **Preserve Legacy Route:** Keep `https://michaelrygiel.com/covid-map/` functioning identically with zero regressions.

### Non-Goals
- No CMS, database, server-side API routes, or authentication (pure static build served via Cloudflare Workers static assets).
- No blog/writing section in this release (can be added cleanly later with Astro Content Collections if wanted).
- No backend proxying to Sleeper, Cloudflare D1, or RLGdle APIs — the 4 embedded mini-previews are lightweight client-side interactive demos that link out to the real live apps.

### Anti-Goals (Failure Conditions)
- **No `CloudOps Incident Commander`:** Explicitly removed by Michael (not an actual project of his).
- **No work oversharing:** Zero internal SWE-hour estimates, report volumes, team/BU counts, cost-cut percentages, or phrases like `"internal AI tools/tooling"`.
- **No AI-writing tells (per `Wikipedia:Signs of AI writing` / `WP:AISIGNS`):** Zero em-dashes (`—`) in site prose, zero negative parallelisms (*"not just X, it's Y"*), zero rule-of-three padding, zero promotional puffery or inflated significance (*pivotal, transformative, comprehensive, testament, tapestry, delve, underscore, vibrant, foster, landscape, craft, frontier, leverage, streamline, 0-to-1, high-signal, agentic workflows, talk shop*), zero superficial `-ing` commentary clauses (*"highlighting...", "underscoring..."*), zero bold-lead-in brochure bullets, and zero dramatic trailing periods on headings. Enforced in `AGENTS.md` and checked by an automated copy-hygiene test against `src/data/site.ts`.
- **No raw printed Gmail on screen:** Keep clickable `mailto:michael.rygiel1@gmail.com` behind `Email` buttons/links (never print the raw address in visible text).
- **No audio on load/click** and **no perpetual unthrottled 60fps background canvas loops**.

---

## 3. Constraints & Technical Reality

1. **Git Sync Before Any Edits:** Local `main` (`e598e2f`, Gatsby 3 + `aws-s3-sync.yml`) is behind GitHub `origin/main` (which upgraded to Gatsby 5 and added `wrangler.jsonc` + `static/covid-map/` on Dec 10, 2026). Implementation **must** fetch and fast-forward/pull latest `origin/main` first so `wrangler.jsonc`, Cloudflare deploy workflows, and `static/covid-map/` are preserved and inspected before replacing Gatsby.
2. **Cloudflare Workers Static Assets & Live Zone Security State (Verified via Cloudflare API):** `michaelrygiel.com` and `www.michaelrygiel.com` are routed to Cloudflare Worker `michaelrygiel-com` (`has_assets: true`, `compatibility_date: 2026-12-09`, `workers/triggered_by: version_upload`). Verified directly against Cloudflare API:
   - `triggers: []` and `builds: []` — **no Cloudflare Workers Builds Git trigger** is configured; production uploads run via `wrangler deploy` / CI. Updating `assets.directory` in `wrangler.jsonc` (`./public` → `./dist`) preserves DNS, SSL, and routing.
   - Live zone `michaelrygiel.com` currently has `ssl: full`, `always_use_https: on`, `automatic_https_rewrites: on`, `tls_1_3: on`, **but** `min_tls_version: 1.0`, `strict_transport_security.enabled: false`, `nosniff: false`, and **no `www` → apex redirect rule**. Hardening those zone settings (with Michael's confirmation) plus shipping `public/_headers` brings the site to full modern HTTPS & security hygiene.
3. **Node Runtime:** Default shell `PATH` points to nvm `Node v16.20.2`, while Homebrew `Node v25.5.0` (`/opt/homebrew/bin/node`) is installed locally. Add `engines.node: ">=20"` in `package.json` and `.nvmrc` (`22`), and configure CI to run Node 22 (using `/opt/homebrew/bin` locally).
4. **Asset Preservation:** `static/covid-map/` from latest `origin/main` must be placed in Astro's `public/covid-map/` so `dist/covid-map/index.html` (and all its JS/CSV/TopoJSON assets) ships intact at `/covid-map/`.
5. **Accessibility & Performance:** WCAG AA contrast in both Light and Dark themes, keyboard-accessible interactive widgets (`aria-pressed`, `focus-visible`), SSR-safe client hydration (no timestamp mismatch errors on load), `prefers-reduced-motion` support, zero hydration or console errors, zero horizontal overflow down to `360px` width.
6. **Rollout Scope & Legacy AWS S3 Workflow *(Pending Michael's confirmation before planning)*:**
   - **Recommended default:** Delete legacy `.github/workflows/aws-s3-sync.yml` if still present on latest `origin/main` (since DNS now routes exclusively to Cloudflare Worker `michaelrygiel-com`), and verify a local build + preview before confirming live production deploy to `michaelrygiel.com`. Final rollout boundary (local branch/PR vs. Cloudflare preview vs. live deploy) will be locked in upon Michael's approval of this spec.

---

## 4. Approaches Considered

| Approach | Stack | Trade-offs | Decision |
| --- | --- | --- | --- |
| **1. Astro + React Islands + Tailwind v4 + Motion + Lucide** | Astro 5 (static output), `@astrojs/react`, Tailwind CSS v4, `motion` (`motion.dev`), `lucide-react`, `clsx`/`tailwind-merge` (shadcn utility pattern) | Near-zero JS for static layout + instant mobile paint; hydrates only the 4 interactive preview islands; built-in image optimization for `personal.jpg`; static `dist/` deploys cleanly to existing `michaelrygiel-com` Worker with zero runtime lock-in. | **Picked** *(our architectural call — best mobile performance & maintainability for a portfolio)* |
| **2. Vite + React 19 SPA + Tailwind v4 + shadcn/ui + Magic UI** | Vite, React 19, TypeScript, Tailwind CSS v4, `shadcn/ui`, `motion` | Simpler single-framework mental model if building a heavy full-screen SPA, but ships full React runtime for static text/timeline and loses Astro's pre-rendered HTML SEO/instant-FCP advantages without extra SSR/prerender config. | Rejected (unnecessary client bundle weight for a largely static showcase) |
| **3. Vite + React + Three.js / React Three Fiber + GSAP** | `@react-three/fiber`, `three`, `gsap`, Tailwind CSS | Great for 3D WebGL playgrounds, but adds ~150–250KB+ bundle weight, risks battery/GPU drain, and works against instant zero-scroll mobile clarity. | Rejected (mismatched with chosen Live App Showcase direction) |

*(Visual direction alternatives explored across 14 live prototypes and graded by a 6-persona panel: **14 Live App Showcase** won `#1` at `9.13/10` with Top-3 placement on 6/6 judges, beating `#2 NYC Transit Map` at `8.88/10` and `#3 Swiss International Poster` at `8.62/10`, and was selected directly by Michael.)*

---

## 5. Detailed Design Specification

### 5.1 Visual System (Grounded in Approved Concept 14 Prototype)
- **Approved Visual Reference:** The layout, spacing, color palette, card proportions, and 4 interactive preview chrome designs were approved by Michael in the live prototype (`c14-showcase.html`, saved in conversation scratch at `/Users/michaelrygiel/.gemini/antigravity/brain/20f137e3-2774-4805-9674-42f4fa848e90/scratch/concepts/c14-showcase.html`), refined here from 5 cards down to a symmetrical **2×2 grid** by removing `CloudOps Incident Commander`. Every layout constraint and widget dataset below is inlined so this spec is self-contained without needing the prototype file.
- **Light Mode (Default):** Warm alabaster canvas (`#FAF9F7`) with subtle top warm/cool radial glow, elevated pure white cards (`#FFFFFF`), warm stone hairline borders (`#E7E5E4`), deep obsidian ink (`#141416`), muted stone secondary text (`#44403C` / `#78716C`), cobalt accent (`#2563EB`), emerald live dot (`#16A34A`).
- **Dark Mode (Toggleable):** Deep obsidian canvas (`#0C0C0E`), elevated charcoal cards (`#141417`), crisp borders (`#26262C`), light ink (`#F5F5F7`), luminous cobalt (`#3B82F6` / `#93C5FD`).
- **Zero-Flash Theme Persistence:** Small inline `<head>` script reads `localStorage` (`mr-theme`), falling back to `light` default (respecting explicit user toggle across reloads).
- **Typography:** Crisp native system display/sans stack (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif`) + tabular monospace (`ui-monospace, "SF Mono", Menlo, monospace`) for counters, years, and specs. Zero external font CDN latency.
- **Mobile First-Glance Vertical Budget (`390×780`):** Topbar (`48px`), compact Hero Card (`16px` padding, `58px` rounded-square avatar, tight bio + `40px` 3-col CTA row + compact trust strip) leaves `~320px+` above the fold so the `Featured Builds` heading and the top interactive `Fantasy Co-Captain` preview card sit visibly in the initial viewport with zero scrolling.

### 5.2 Page Sections & Exact Content

#### A. Sticky Topbar (`48px` mobile / `56px` desktop)
- Left: Cobalt dot + `Michael Rygiel` anchor (`#top`).
- Right: `Projects` (`#projects`), `Work` (`#work`), and Theme Toggle button (`Dark` / `Light` with Lucide `Moon` / `Sun` icon).

#### B. Hero Card (Tuned for Zero-Scroll `390×780` First-Glance)
- **Header row:** Rounded-square portrait (`src/assets/personal.jpg`, optimized WebP/AVIF via Astro `<Image>`, `84px` desktop / `58px` mobile), `<h1>Michael Rygiel</h1>`, subhead `Forward Deployed Engineer · Google Cloud · New York, NY`.
- **Plain human bio:**
  > Previously ChromeOS and FordLabs. I work on AI systems by day and build fun projects on the side.
- **CTA row (equal 3-col grid on mobile, compact row on desktop, `>= 40px` tap height):**
  1. Primary cobalt button: `LinkedIn` (`https://www.linkedin.com/in/michael-rygiel/`)
  2. Secondary button: `GitHub` (`https://github.com/michaelrygiel`)
  3. Secondary button: `Email` (`mailto:michael.rygiel1@gmail.com`)
- **Pedigree Trust Strip:** Quiet bordered footer row inside the Hero Card: `Google Cloud · ChromeOS · FordLabs · SoarTech · U-M '18`.

#### C. Featured Builds (`#projects` — Symmetrical 2×2 Grid on Desktop, 1-Col Stack on Mobile)
Each card contains: (1) Interactive Mini-UI Preview Stage at top, (2) Title + Status Badge (`Live` / `Live Archive`), (3) Plain 1–2 sentence description, (4) Tech stack pills, and (5) Clean direct launch row (`domain.com ↗`).

1. **Fantasy Co-Captain** (`https://fantasycocaptain.com`) — *Live · 2026*
   - **Copy:** *"Public Sleeper league tool for dynasty and redraft player values, league power rankings, and trade checks. Read-only, no account needed."*
   - **Stack:** `TypeScript`, `Sleeper API`, `Applied AI`
   - **Interactive React Island (exact verified mechanics from Concept 14):** Mini dark-slate Trade Check card with working `Dynasty` / `Redraft` toggle + toggleable Side A add-on button (`aria-pressed`) that recalculates totals, balance meter width (`clamped 18%–82%`), diff %, and verdict pill:
     - **Dynasty dataset:** Side A = `B. Robinson · RB` (`6,840`) + toggleable `2027 2nd Rd` (`+1,480`) vs Side B = `J. Chase · WR` (`8,410`) + muted `Read-only · Sleeper` caption row.
     - **Redraft dataset:** Side A = `B. Robinson · RB` (`7,950`) + toggleable `J. Addison · WR` (`+1,340`) (the draft pick cleanly swaps to a player add-on in Redraft!) vs Side B = `J. Chase · WR` (`8,320`).
     - **Verdict thresholds:** `deltaPct = |totalA - totalB| / max(totalA, totalB) * 100`. If `<= 5.5%` → `Fair Trade · Balanced` (emerald); else if `totalB > totalA` → `Favors Side B` (amber); else → `Favors Side A` (cobalt).
   - **Mobile QA fix from panel:** Adjust player-row padding and font sizing at `390px` so `B. Robinson`, `J. Chase`, and `Read-only` **never clip or truncate with ellipses**.

2. **How Long Has It Been Since?** (`https://howlonghasitbeensince.com`) — *Live · 2026*
   - **Copy:** *"Live day counters for sports rivalries and championship droughts across CFB, CBB, NFL, NBA, MLB, and NHL."*
   - **Stack:** `Cloudflare Workers`, `D1`, `636+ counters`
   - **Interactive React Island:** Live 1Hz ticking drought counter (`DAYS` + `HHh : MMm : SSs`, computed client-side after mount to avoid static-build vs. client SSR hydration mismatch, with a single `setInterval(1000)` paused when `document.hidden` is true) across 4 enduring championship droughts *(CFB pick is our call — replacing an annually-flipping rivalry with the #1 featured CFB drought on `howlonghasitbeensince.com`)*:
     - `NFL` (default): `Since the Jets won the Super Bowl` — `Jan 12, 1969` (`Date.UTC(1969, 0, 12, 23, 30, 0)`)
     - `CFB`: `Since Texas A&M won a National Title` — `Jan 1, 1940` (`Date.UTC(1940, 0, 1, 22, 0, 0)`)
     - `NHL`: `Since the Maple Leafs won the Stanley Cup` — `May 2, 1967` (`Date.UTC(1967, 4, 2, 23, 0, 0)`)
     - `MLB`: `Since Cleveland won the World Series` — `Oct 11, 1948` (`Date.UTC(1948, 9, 11, 22, 0, 0)`)

3. **RLGdle** (`https://rlgdle.com`) — *Live · 2026*
   - **Copy:** *"Daily word game. Roll 7 random letters once a day. Whatever they spell scores, with badges and leaderboards."*
   - **Stack:** `Cloudflare Workers`, `Daily Game`
   - **Interactive React Island *(interaction refinement is our call — faithful to real `rlgdle.com` and Concept 14)*:** 7-letter physical tile row backed by a curated lightweight table of 12+ lucky 7-letter rolls (`CLOUDS`, `PLAYER`, `BLITZ`, `KNIGHTS`, `SPARK`, `BOULDER`, `PIXELS`, `FROSTY`, `TRAILS`, `ROCKET`, `SCORED`, `GAMERS`) with contiguous word-match highlights, score (`pts`), and badge (`6-Letter Run`, `Full 7!`, `Rare Z`, `Rare X`, etc.) — zero heavy dictionary bundle. Clicking `Roll ↻` **or** tapping the tile strip rolls a fresh 7-letter board with staggered `motion` spring flip animation (no per-tile hold/locking, matching how `rlgdle.com` works).

4. **US COVID-19 Map** (`https://michaelrygiel.com/covid-map/`) — *Live Archive · 2020*
   - **Copy:** *"Interactive D3 county and state outbreak map built during the 2020 COVID-19 Global Hackathon."*
   - **Stack:** `D3.js`, `TopoJSON`, `GitHub Actions`
   - **Interactive React Island *(exact Concept 14 design — illustrative qualitative readout is our call so zero fake numeric stats appear)*:** Stylized 50-state + DC tile-grid SVG choropleth (`11×8` layout, `viewBox="0 0 330 226"`) with 3 illustrative 2020 wave snapshots (`Apr '20`, `Jul '20`, `Nov '20`) and a 5-step color legend. Hovering, tapping, or keyboard-selecting (`Enter`/`Space`) any state updates the live readout with **qualitative intensity tiers** (`Low`, `Moderate`, `Elevated`, `High`, `Peak` — e.g. `MI · Nov '20 · Peak`), never fabricated numeric case counts. Card links directly to the real live D3 map at `/covid-map/`.

#### D. Experience Timeline (`#work`)
Clean elevated card with vertical timeline rail, cobalt highlight dot on current role:
1. **Google Cloud** · `2026 – Present` · New York, NY — *Forward Deployed Engineer*  
   Working with customers on applied AI and agent systems.
2. **Google (ChromeOS)** · `2021 – 2026` · Boulder, CO — *Senior Software Engineer*  
   Worked on ChromeOS networking, including public Wi-Fi captive portal reliability, and applied AI projects.  
   Public links: [Google Support Docs](https://support.google.com/chrome/a/answer/16216153?hl=en) · [Chrome Unboxed](https://chromeunboxed.com/chromeos-gets-its-last-update-of-2022/#:~:text=Captive%20Portal%20Improvements)
3. **FordLabs (Ford Motor Company)** · `2019 – 2021` · Ann Arbor, MI — *Software Engineer*  
   Full-stack product engineering in Ford's software lab, including Find Your Ford and open-source PeopleMover.  
   Public link: [ford.com/used](https://www.ford.com/used/)
4. **Soar Technology** · `2017 – 2019` · Ann Arbor, MI — *Software Engineer*  
   Machine learning data pipelines, Dockerized model APIs, and web interfaces.

#### E. Education & Core Tools (2-Column Strip on Desktop, Stacked on Mobile)
- **Education:** University of Michigan — B.S.E. with Honors in Computer Science, Minor in Mathematics (2018 · Ann Arbor, MI).
- **Core Tools:** `Python`, `TypeScript`, `Go`, `SQL`, `C++`, `Gemini / ADK`, `React`, `Cloudflare Workers`, `D1`, `GCP`, `BigQuery`, `gRPC`, `Docker`, `D3.js`.

#### F. Footer & 404 Page
- **Footer:** `© 2026 Michael Rygiel · New York, NY` · `Personal site. Projects and views are my own.` · `LinkedIn` / `GitHub` / `Email`.
- **404 Page (`src/pages/404.astro`):** Clean matching card linking back to `/` and `/covid-map/`.

### 5.3 Legacy URL Handling (Our Call)
Because old links or search engine results may still point to `/projects`, `/projects/`, `/about`, or `/about/`:
- Add lightweight Astro static redirects or Cloudflare `_redirects` (`/projects` → `/#projects`, `/about` → `/#work`) so zero indexed URLs break with 404s.

### 5.4 Security & Full HTTPS Specification
- **Static Response Headers (`public/_headers`, served by Cloudflare Workers Static Assets):**
  - Apply globally (`/*`):
    - `Strict-Transport-Security: max-age=31536000; includeSubDomains` *(start without irreversible `preload` until verified)*
    - `X-Content-Type-Options: nosniff`
    - `X-Frame-Options: DENY`
    - `Referrer-Policy: strict-origin-when-cross-origin`
    - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
    - `Cross-Origin-Opener-Policy: same-origin`
    - `Content-Security-Policy`: strict policy for the main site (`default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; upgrade-insecure-requests`). Load the zero-flash theme initializer from an external blocking script (`/theme-init.js`) or verified hash so no `'unsafe-inline'` script fallback is needed on the main site.
  - Scoped override for `/covid-map/*`: inspect `static/covid-map/index.html` after pulling `origin/main` so any legitimate CDN script/data host used by the 2020 D3 archive is explicitly allowlisted on `/covid-map/*` without loosening CSP for the rest of the site.
  - Immutable caching for Astro hashed bundles (`/_astro/*` → `Cache-Control: public, max-age=31536000, immutable`).
  - Block search indexing of preview subdomains (`https://*.workers.dev/*` → `X-Robots-Tag: noindex`).
- **Cloudflare Zone Hardening (applied on live cutover, with Michael's confirmation):**
  - Raise `min_tls_version` from `1.0` → `1.2` (keeping `tls_1_3: on`, `always_use_https: on`, `automatic_https_rewrites: on`, `ssl: strict` / Full (strict)).
  - Enable Cloudflare HSTS (`max_age: 31536000`, `include_subdomains: true`, `nosniff: true`, `preload: false`).
  - Add a 301 canonical redirect rule from `https://www.michaelrygiel.com/*` → `https://michaelrygiel.com/$1` so `www` and apex never split SEO equity.
- **Link & Dependency Hygiene:** `rel="noopener noreferrer"` on all external `target="_blank"` links, zero third-party ad/tracker scripts, zero inline user-input `innerHTML`, `npm audit` clean on production dependencies.

### 5.5 Full SEO & WCAG 2.2 AA Accessibility Specification
- **SEO:**
  - Canonical `<link rel="canonical" href="https://michaelrygiel.com/">` and clean `<title>` / `<meta name="description">` tailored to Michael's current role and live apps.
  - Custom static `1200×630` OpenGraph / Twitter preview image (`public/og-card.png`) + complete `og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image`, `og:image:alt`, and `twitter:card="summary_large_image"` tags.
  - Structured data (`application/ld+json` `Person` + `WebSite` schema) citing strictly public info (name, jobTitle, worksFor, alumniOf, addressLocality `New York, NY`, `url`, `sameAs` LinkedIn & GitHub).
  - `public/robots.txt` pointing to `https://michaelrygiel.com/sitemap-index.xml`, generated automatically via `@astrojs/sitemap`.
  - Branded SVG favicon (`public/favicon.svg`) + Apple touch icon + web manifest metadata.
  - High Core Web Vitals: pre-rendered static HTML, AVIF/WebP optimized headshot with explicit `width`/`height` + `fetchpriority="high"`, zero external font CDN requests (0ms font FOIT/CLS).
- **Accessibility (WCAG 2.2 AA):**
  - `<html lang="en">`, visible-on-focus `Skip to main content` link targeting `<main id="main">`, semantic landmarks (`header`, `nav`, `main`, `section`, `article`, `footer`), single `<h1>`, clean heading hierarchy (`h1` → `h2` → `h3`).
  - Verified `>= 4.5:1` contrast for all body/secondary text and `>= 3:1` for UI borders/controls in **both** Light and Dark themes.
  - Clear `:focus-visible` focus rings across every link, button, toggle, and SVG state tile; `>= 44×44px` minimum interactive touch targets (or generous hit padding) on mobile and desktop.
  - Full keyboard operability (`Tab`, `Shift+Tab`, `Enter`, `Space`) + `aria-pressed`, `aria-live="polite"`, and clear `aria-label`s across all 4 React islands; decorative SVGs marked `aria-hidden="true"`.
  - Motion safety: wrap interactive animations in `<MotionConfig reducedMotion="user">` and pair with CSS `@media (prefers-reduced-motion: reduce)`.
  - Verified with Lighthouse SEO + Accessibility + Best Practices audit via Chrome DevTools MCP before sign-off.

### 5.6 Maintainability: `AGENTS.md`, Templates & Copy Guardrails
- **`AGENTS.md` (repo root):** Clear, concise handbook for Michael and any future coding agent covering:
  - Directory map & single-source-of-truth schema (`src/data/site.ts`).
  - Step-by-step recipes for updating bio/role, adding an experience entry, adding/removing a project build (including how to add or skip an interactive preview island), and editing security headers without breaking `/covid-map/`.
  - Hard privacy boundaries (public info only; explicit list of forbidden confidential metrics/claims; never print raw Gmail visibly).
  - Complete **`Wikipedia:Signs of AI writing` (`WP:AISIGNS`)** anti-AI writing checklist (em-dashes, negative parallelisms, rule-of-three padding, promotional puffery, superficial `-ing` analysis, banned buzzwords, bold-lead-in bullet clichés).
  - Exact build, test, copy-lint, local preview, and Cloudflare deploy commands (including Node >= 20 requirement).
- **Reusable Templates (`docs/templates/`):**
  - `docs/templates/add-project.md` — copy-paste TypeScript object + optional React preview island checklist + pre-ship SEO/a11y/AI-writing check.
  - `docs/templates/update-role.md` — copy-paste experience entry + hero subhead/trust-strip update checklist.
- **Automated Copy Hygiene Test:** Lightweight unit test inspecting all rendered strings in `src/data/site.ts` to catch accidental em-dashes in copy, banned `WP:AISIGNS` buzzwords/phrases, confidential metric leaks, or visibly printed Gmail addresses before build/deploy.

### 5.7 Deployment & Repo Structure (Our Call)
- Target layout after syncing `origin/main`:
  - `AGENTS.md` + `docs/templates/add-project.md` + `docs/templates/update-role.md`
  - `astro.config.mjs` (static output to `dist/`, React + Tailwind v4 Vite plugin + `@astrojs/sitemap`, `site: "https://michaelrygiel.com"`)
  - `wrangler.jsonc` (preserve existing worker name `michaelrygiel-com` and `compatibility_date`, point `assets.directory` to `"./dist"`)
  - `public/_headers`, `public/robots.txt`, `public/favicon.svg`, `public/og-card.png`, `public/theme-init.js`, and `public/covid-map/` (moved verbatim from `static/covid-map/`)
  - `src/assets/personal.jpg` (moved from `src/images/personal.jpg` for Astro image optimization)
  - `src/data/site.ts` (typed single source of truth for all content)
  - `src/components/` (Astro layout/sections + 4 focused React preview islands)
  - `src/pages/index.astro`, `src/pages/404.astro`, plus `/projects` & `/about` redirect routes.
- Remove obsolete Gatsby packages (`gatsby`, `gatsby-config.js`, legacy `src/components/*.module.css`) and update CI workflow (inspecting whatever exists on latest `origin/main` after pull) to run `npm ci && npm test && npm run build` on Node 22.

---

## 6. Left to the Builder

- Exact Tailwind CSS v4 `@theme` variable definitions and component file split.
- Exact `motion` spring physics parameters and `prefers-reduced-motion` guards.
- Exact favicon SVG artwork and `public/og-card.png` (`1200×630`) visual composition matching the Light theme card system.
- Exact `/covid-map/*` CSP allowlist after inspecting `static/covid-map/index.html` from latest `origin/main`.
- Inspecting exact `wrangler.jsonc` and `.github/workflows/*` contents on latest `origin/main` after pulling, and adapting the CI build command accordingly.
- Automated build verification (`npm run build`), unit/smoke tests (drought day math, trade diff math, RLGdle roller, copy-hygiene `WP:AISIGNS` + privacy guard), Chrome visual QA at desktop (`1440×860`) and mobile (`390×780`), Lighthouse SEO/Accessibility/Best Practices audit, and `/covid-map/` verification.
