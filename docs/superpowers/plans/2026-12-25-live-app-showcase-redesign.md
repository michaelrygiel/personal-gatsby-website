# `michaelrygiel.com` Live App Showcase Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `michaelrygiel.com` from aging Gatsby into a fast, accessible, SEO-complete Astro 5 + React Islands + Tailwind CSS v4 + Motion + Lucide site showcasing Michael's 4 verified public builds in a symmetrical 2×2 interactive grid, while preserving `/covid-map/`, adding strict Cloudflare security headers, and shipping `AGENTS.md` + update templates.

**Architecture:** Static Astro 5 output (`dist/`) deployed to the existing Cloudflare Worker `michaelrygiel-com` via Workers Static Assets (`wrangler.jsonc`). All profile, experience, education, skills, and project copy lives in a single typed module (`src/data/site.ts`), static layout/sections render with zero JS, and only the 4 interactive preview cards hydrate as lightweight React islands. Legacy `static/covid-map/` moves verbatim into `public/covid-map/` alongside `public/_headers`, `public/robots.txt`, `public/theme-init.js`, `public/favicon.svg`, and `public/og-card.png`.

**Tech Stack:** Astro 5 (`output: "static"`), `@astrojs/react`, `@astrojs/sitemap`, React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), `motion`, `lucide-react`, `clsx`, `tailwind-merge`, Vitest, Cloudflare Workers Static Assets (`wrangler.jsonc`).

**Spec:** `docs/superpowers/specs/2026-12-25-live-app-showcase-redesign-design.md`

## Global Constraints

- **Node Runtime:** Target Node `>= 20` (`engines.node: ">=20"`, `.nvmrc` = `22`, CI Node `22`; locally prepend `/opt/homebrew/bin` so Node v25+ is used instead of nvm v16).
- **Exact 4 Verified Builds (2×2 Grid):** `Fantasy Co-Captain`, `How Long Has It Been Since?`, `RLGdle`, and `US COVID-19 Map`. Zero references to `CloudOps Incident Commander` anywhere.
- **Privacy Boundaries:** Strictly public LinkedIn / docs / press facts only. Zero confidential metrics (`15,000`, `SWEh`, `300+`, `15+ teams`, `50%`), zero `"internal AI"` phrasing, zero raw printed `michael.rygiel1@gmail.com` in visible text (`mailto:` hrefs only), footer includes `Personal site. Projects and views are my own.`.
- **Zero AI-Writing Tells (`WP:AISIGNS`):** Zero em-dashes (`—`) in prose copy, zero negative parallelisms (`not just X, it's Y`), zero rule-of-three padding, zero promotional puffery/buzzwords (`delve`, `tapestry`, `testament`, `pivotal`, `transformative`, `comprehensive`, `vibrant`, `foster`, `underscore`, `landscape`, `craft`, `frontier`, `leverage`, `streamline`, `0-to-1`, `high-signal`, `agentic workflows`, `talk shop`), zero superficial `-ing` clauses, zero trailing periods on headings.
- **Mobile First-Glance (`390×780`):** Without scrolling, viewport must show portrait, full name, role + company + city, bio, 3-col CTA row, career trust strip, and top interactive build card (`Fantasy Co-Captain`), with zero horizontal overflow down to `360px` and zero player-label ellipsis clipping.
- **Security, SEO & WCAG 2.2 AA:** External `/theme-init.js` so main-site CSP needs no `'unsafe-inline'` scripts; scoped `/covid-map/*` CSP rule preserving the 2020 D3 app; `>= 4.5:1` text contrast and `>= 3:1` UI contrast in Light & Dark modes; keyboard operability + `<MotionConfig reducedMotion="user">`; full canonical/OG/Twitter/JSON-LD/robots/sitemap metadata.
- **Modern Web Guidance:** Before authoring HTML/CSS/client JS in Tasks 4–5, check `npx -y modern-web-guidance@latest` for dark mode, accessibility, and security patterns.

## Review Focus

1. **Static SSR vs. Client Clock Hydration Mismatch:** `DroughtCounterPreview` must never bake `Date.now()` into prerendered HTML (which triggers React `#418`/`#425` hydration errors); render an SSR-safe placeholder and compute live ticks post-mount, pinned by unit test in Task 4.
2. **Timer Leaks & Negative Elapsed Time:** `DroughtCounterPreview` must clamp negative elapsed values to `0`, pause `setInterval` when `document.hidden` becomes `true`, and clear its interval on unmount, pinned by unit tests in Tasks 3 & 4.
3. **Strict CSP Breaking `/covid-map/`:** Main-site `script-src 'self'` must not break external CDN scripts or inline code inside `public/covid-map/index.html`; pinned by automated CSP-coverage test in Task 6 and live browser check of `/covid-map/` in Task 7.
4. **Copy, Privacy & Removed-Project Regressions:** Future edits to `src/data/site.ts` must not reintroduce em-dashes, `WP:AISIGNS` clichés, `"CloudOps"`, `"internal AI"`, private metrics, or visible raw email addresses; pinned by `tests/site-copy.test.ts` in Task 2.
5. **Mobile `390×780` Clipping/Overflow & Dark-Theme Flash:** `theme-init.js` must handle missing/throwing `localStorage` cleanly without flashing (pinned in Task 5), and live Chrome checks at `390×780` + `360×780` must verify `scrollWidth <= clientWidth`, top build card visible above `y = 780`, and zero ellipsis truncation on `B. Robinson · RB` / `J. Chase · WR` (pinned in Task 7).

---

### Task 1: Sync Git Branch, Preserve Legacy Assets & Scaffold Astro 5 + Tailwind v4 + Vitest

**Files:**
- Modify: `package.json`, `wrangler.jsonc`, `.gitignore`
- Create: `.nvmrc`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`
- Move: `static/covid-map/` → `public/covid-map/`, `src/images/personal.jpg` → `src/assets/personal.jpg`
- Remove: `gatsby-config.js`, legacy `src/components/*`, legacy `src/pages/*.js`

**Interfaces:**
- Produces: Working Astro 5 static build outputting `dist/` (including `dist/covid-map/index.html`), Vitest runner (`npm test`), `wrangler.jsonc` pointing `assets.directory` to `"./dist"`.

- [ ] **Step 1: Sync `main` with latest `origin/main` and branch cleanly**

Run (outside sandbox if GitHub fetch requires network):
```bash
git fetch origin && git merge --ff-only origin/main
git checkout -b feat/live-app-showcase-redesign
```
Inspect `wrangler.jsonc`, `.github/workflows/*`, and `static/covid-map/index.html` right after fast-forwarding so their exact contents inform Tasks 1 and 6. Commit the approved spec `docs/superpowers/specs/2026-12-25-live-app-showcase-redesign-design.md` on the new branch.

- [ ] **Step 2: Preserve `/covid-map/` and portrait image**

Move `static/covid-map/` verbatim to `public/covid-map/` (removing empty `static/` if nothing else remains) and move `src/images/personal.jpg` to `src/assets/personal.jpg`. Remove obsolete Gatsby files (`gatsby-config.js`, legacy `src/components/*`, `src/pages/*.js`, `.cache/`).

- [ ] **Step 3: Configure Astro 5, React 19, Tailwind v4, Sitemap, Motion, Lucide, and Vitest**

Create `.nvmrc` (`22`), `tsconfig.json` (extending `astro/tsconfigs/strict`, `jsx: "react-jsx"`, `@/*` path alias), `vitest.config.ts` (node environment by default, `@/*` alias), `astro.config.mjs` (`site: "https://michaelrygiel.com"`, `output: "static"`, integrations `[react(), sitemap()]`, `vite: { plugins: [tailwindcss()] }`), and update `package.json` (`engines.node: ">=20"`, scripts `dev`, `build`, `preview`, `test: "vitest run"`, `typecheck: "astro check && tsc --noEmit"`). Update `wrangler.jsonc` keeping the existing `name: "michaelrygiel-com"` and `compatibility_date` while setting `assets.directory` to `"./dist"` (and `assets.not_found_handling: "404-page"`). Update `.gitignore` for `dist/`, `.astro/`, `node_modules/`.

- [ ] **Step 4: Install dependencies using Node `>= 20` and run scaffold smoke build**

Run (with `/opt/homebrew/bin` prepended to `PATH`):
```bash
PATH="/opt/homebrew/bin:$PATH" npm install
PATH="/opt/homebrew/bin:$PATH" npx astro build
```
Verify exit 0 and `test -f dist/covid-map/index.html` passes (using a minimal placeholder `src/pages/index.astro` if needed for the smoke check).

- [ ] **Step 5: Commit scaffold**

```bash
git add -A
git commit -m "chore: scaffold Astro 5 + React + Tailwind v4 and preserve covid-map"
```

---

### Task 2: Single-Source Typed Content (`src/data/site.ts`) & Copy-Hygiene Guard Tests

**Files:**
- Create: `src/data/site.ts`, `src/lib/cn.ts`
- Test: `tests/site-copy.test.ts`

**Interfaces:**
- Produces:
  - `src/lib/cn.ts`: `export function cn(...inputs: ClassValue[]): string`
  - `src/data/site.ts`: `export const SITE: SiteConfig`, `export const BUILDS: readonly BuildItem[]`, `export const EXPERIENCE: readonly ExperienceItem[]`, `export const EDUCATION: EducationItem`, `export const CORE_TOOLS: readonly string[]`, `export const TRADE_DATA: Record<TradeFormat, TradeFormatData>`, `export const DROUGHT_COUNTERS: readonly DroughtCounterItem[]`, `export const RLGDLE_ROLLS: readonly RlgRoll[]`, `export const COVID_STATES: readonly StateTile[]`, `export const COVID_WAVES: readonly WaveMeta[]`, `export const SEVERITY_LABELS: readonly string[]`.

- [ ] **Step 1: Write failing copy-hygiene and schema tests (`tests/site-copy.test.ts`)**

Test assertions pinning the spec & Review Focus #4:
- `BUILDS` has length `4` with IDs `['fantasy-co-captain', 'how-long-has-it-been-since', 'rlgdle', 'covid-map']`.
- Serialized visible text across `SITE`, `BUILDS`, `EXPERIENCE`, `EDUCATION`, and `CORE_TOOLS` (excluding URLs/hrefs):
  - Contains zero matches for `/cloudops/i` or `/internal ai/i`.
  - Contains zero em-dashes (`—`) in prose descriptions/bio/summaries.
  - Contains zero `WP:AISIGNS` banned words/patterns: `delve`, `tapestry`, `testament`, `pivotal`, `transformative`, `comprehensive`, `vibrant`, `foster`, `underscore`, `landscape`, `craft`, `frontier`, `leverage`, `streamline`, `0-to-1`, `high-signal`, `agentic workflows`, `talk shop`, `/not just .+ but/i`.
  - Contains zero private metrics (`15,000`, `SWEh`, `300+`, `15+ teams`, `50%`).
  - Contains zero visible occurrences of `michael.rygiel1@gmail.com` (raw email only appears inside `SITE.links.emailHref` starting with `mailto:`).
- `SITE.footerDisclaimer` equals `'Personal site. Projects and views are my own.'`.
- `DROUGHT_COUNTERS` contains exact 4 tabs (`nfl`, `cfb`, `nhl`, `mlb`) with exact UTC epochs (`1969-01-12`, `1940-01-01`, `1967-05-02`, `1948-10-11`).

- [ ] **Step 2: Run test to verify it fails**

Run: `PATH="/opt/homebrew/bin:$PATH" npm test -- tests/site-copy.test.ts`
Expected: FAIL (`Cannot find module '../src/data/site'`).

- [ ] **Step 3: Implement `src/lib/cn.ts` and `src/data/site.ts`**

Populate `src/data/site.ts` with all exact verified Dec 2026 copy, URLs, public links, Fantasy Co-Captain Dynasty/Redraft numbers, 4 championship drought counters (`NFL` Jets `Jan 12, 1969`, `CFB` Texas A&M `Jan 1, 1940`, `NHL` Maple Leafs `May 2, 1967`, `MLB` Cleveland `Oct 11, 1948`), 12 curated RLGdle lucky rolls, and 51 US state+DC grid tiles + 3 2020 wave intensity columns from Section 5.2 of the spec. Keep clean TypeScript interfaces and inline comments showing how to add a build or role.

- [ ] **Step 4: Run test to verify it passes**

Run: `PATH="/opt/homebrew/bin:$PATH" npm test -- tests/site-copy.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/cn.ts src/data/site.ts tests/site-copy.test.ts
git commit -m "feat: add typed site data module and WP:AISIGNS copy hygiene tests"
```

---

### Task 3: Pure Widget Logic Module (`src/lib/widgets.ts`) & Unit Tests

**Files:**
- Create: `src/lib/widgets.ts`
- Test: `tests/widgets.test.ts`

**Interfaces:**
- Consumes: `TRADE_DATA`, `COVID_STATES`, `COVID_WAVES`, `SEVERITY_LABELS` and types from `src/data/site.ts`.
- Produces:
  - `export function computeTradeCheck(format: TradeFormat, includeAddon: boolean): TradeResult` (returns `{ totalA, totalB, deltaPct, meterPct, verdict, tone, addonLabel, addonVal, valA1, valB1 }`)
  - `export function computeElapsedParts(epochMs: number, nowMs: number): ElapsedParts` (returns `{ days, hours, minutes, seconds, daysFormatted, clockFormatted }`)
  - `export function pickNextRollIndex(currentIndex: number, total: number, randomValue: number): number`
  - `export function getMapReadout(stateCode: string, waveKey: WaveKey): { stateCode: string; waveLabel: string; severity: string; level: number; text: string }`

- [ ] **Step 1: Write failing widget logic tests (`tests/widgets.test.ts`)**

Test assertions pinning the spec & Review Focus #2:
- `computeTradeCheck('dynasty', true)` → `totalA: 8320`, `totalB: 8410`, `deltaPct` ~ `1.1`, `verdict: 'Fair Trade · Balanced'`, `tone: 'fair'`, `addonLabel: '2027 2nd Rd'`.
- `computeTradeCheck('dynasty', false)` → `totalA: 6840`, `totalB: 8410`, `verdict: 'Favors Side B'`, `tone: 'warn'`.
- `computeTradeCheck('redraft', true)` → `totalA: 9290`, `totalB: 8320`, `verdict: 'Favors Side A'`, `tone: 'blue'`, `addonLabel: 'J. Addison · WR'`.
- `computeTradeCheck('redraft', false)` → `totalA: 7950`, `totalB: 8320`, `deltaPct <= 5.5`, `verdict: 'Fair Trade · Balanced'`.
- `computeElapsedParts(epoch, epoch - 5000)` clamps cleanly to `days: 0`, `clockFormatted: '00h : 00m : 00s'` (never negative).
- `computeElapsedParts(Date.UTC(1969, 0, 12, 23, 30, 0), Date.UTC(2026, 11, 25, 0, 35, 9))` formats comma-grouped days and zero-padded `01h : 05m : 09s`.
- `pickNextRollIndex(idx, 12, r)` never returns `idx` for any `r` in `[0, 1)`.
- `getMapReadout('MI', 'nov')` returns `{ severity: 'Peak', text: "MI · Nov '20 · Peak" }` with zero numeric case-count fabrications.

- [ ] **Step 2: Run test to verify it fails**

Run: `PATH="/opt/homebrew/bin:$PATH" npm test -- tests/widgets.test.ts`
Expected: FAIL (`Cannot find module '../src/lib/widgets'`).

- [ ] **Step 3: Implement `src/lib/widgets.ts`**

Implement all four pure functions using `TRADE_DATA`, `COVID_STATES`, `COVID_WAVES`, and `SEVERITY_LABELS`, with `meterPct` clamped to `[18, 82]` and `deltaPct <= 5.5` threshold for `'Fair Trade · Balanced'`.

- [ ] **Step 4: Run test to verify it passes**

Run: `PATH="/opt/homebrew/bin:$PATH" npm test -- tests/widgets.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/widgets.ts tests/widgets.test.ts
git commit -m "feat: add pure interactive preview calculation helpers with unit tests"
```

---

### Task 4: 4 Interactive React Preview Islands (Motion + Lucide + WCAG 2.2 AA)

**Files:**
- Create: `src/components/previews/TradeCheckPreview.tsx`
- Create: `src/components/previews/DroughtCounterPreview.tsx`
- Create: `src/components/previews/RlgdlePreview.tsx`
- Create: `src/components/previews/CovidMapPreview.tsx`
- Test: `tests/drought-lifecycle.test.ts`

**Interfaces:**
- Consumes: `src/data/site.ts`, `src/lib/widgets.ts`, `src/lib/cn.ts`, `motion/react` (`motion`, `MotionConfig`), `lucide-react`.
- Produces:
  - Default/named React components `TradeCheckPreview`, `DroughtCounterPreview`, `RlgdlePreview`, `CovidMapPreview` (zero required props, self-contained `<MotionConfig reducedMotion="user">`), plus exported hook/controller `startVisibilityAwareTicker(onTick, doc, win)` in `DroughtCounterPreview.tsx` for deterministic visibility-pause unit testing.

- [ ] **Step 1: Run `modern-web-guidance` check for accessibility and reduced-motion patterns**

Run `npx -y modern-web-guidance@latest search "accessible live region button"` / `"prefers reduced motion"` (per `modern-web-guidance` skill) and apply retrieved guidance.

- [ ] **Step 2: Write failing lifecycle & SSR-safety test (`tests/drought-lifecycle.test.ts`)**

Test assertions pinning Review Focus #1 & #2:
- `renderToStaticMarkup(<DroughtCounterPreview />)` renders cleanly without reading `Date.now()` into the output (`--` or SSR-safe initial placeholder, deterministic across two calls separated by time).
- `startVisibilityAwareTicker` calls `onTick` immediately when visible, pauses and clears the interval when `visibilitychange` fires with `hidden = true`, restarts cleanly when `hidden = false`, and clears the interval on cleanup.

- [ ] **Step 3: Run test to verify it fails**

Run: `PATH="/opt/homebrew/bin:$PATH" npm test -- tests/drought-lifecycle.test.ts`
Expected: FAIL.

- [ ] **Step 4: Implement all 4 React preview islands**

- `TradeCheckPreview.tsx`: Dark-slate trade card with `Dynasty`/`Redraft` segmented toggle (`aria-pressed`), Side A toggleable add-on button (`2027 2nd Rd` / `J. Addison · WR`), animated `motion.div` balance bar, `aria-live="polite"` verdict pill. Use compact `390px` mobile padding/font classes (`text-[11.5px]` / tight gap) and `Read-only` label so `B. Robinson · RB`, `J. Chase · WR`, and `Read-only` never clip with ellipses.
- `DroughtCounterPreview.tsx`: Live counter with `NFL` / `CFB` / `NHL` / `MLB` tabs (`aria-pressed`), SSR-safe initial state (hydrates live elapsed clock in `useEffect` via `startVisibilityAwareTicker`), tabular-nums monospace digits.
- `RlgdlePreview.tsx`: 7-tile board + `Roll` button with Lucide `RotateCw` icon; clicking either `Roll` or the tile strip triggers a non-repeating roll with staggered `motion.div` tile pop (`MotionConfig reducedMotion="user"`), highlighting matched letters and announcing `word · pts` + badge via `aria-live="polite"`.
- `CovidMapPreview.tsx`: 50-state + DC `11×8` SVG tile-grid (`viewBox="0 0 330 226"`), `Apr '20` / `Jul '20` / `Nov '20` wave buttons, keyboard (`tabIndex={0}`, `role="button"`, `Enter`/`Space`) + mouse/tap tile selection updating the `aria-live="polite"` qualitative severity readout, plus 5-step color legend.

- [ ] **Step 5: Run tests and TypeScript check**

Run: `PATH="/opt/homebrew/bin:$PATH" npm test && PATH="/opt/homebrew/bin:$PATH" npx tsc --noEmit`
Expected: PASS with zero TypeScript errors.

- [ ] **Step 6: Commit**

```bash
git add src/components/previews/ tests/drought-lifecycle.test.ts
git commit -m "feat: add 4 interactive React preview islands with Motion and a11y"
```

---

### Task 5: Design System, Zero-Flash Theme Init, Full SEO/A11y Layout, OG Card & Routes

**Files:**
- Create: `public/theme-init.js`, `public/favicon.svg`, `public/og-card.png`
- Create: `src/styles/global.css`
- Create: `src/layouts/BaseLayout.astro`
- Create: `src/components/TopBar.astro`, `src/components/HeroCard.astro`, `src/components/BuildsGrid.astro`, `src/components/ExperienceTimeline.astro`, `src/components/EducationSkills.astro`, `src/components/SiteFooter.astro`
- Create/Update: `src/pages/index.astro`, `src/pages/404.astro`, `src/pages/projects.astro`, `src/pages/about.astro`
- Test: `tests/theme-init.test.ts`

**Interfaces:**
- Consumes: `src/data/site.ts`, `src/assets/personal.jpg`, 4 React preview components from Task 4.
- Produces: Complete static pages `/`, `/404.html`, `/projects/`, `/about/`, plus `/sitemap-index.xml`, `public/theme-init.js`, `public/favicon.svg`, `public/og-card.png`.

- [ ] **Step 1: Write failing test for `public/theme-init.js` (`tests/theme-init.test.ts`)**

Test assertions pinning Review Focus #5:
- Reads `mr-theme` from `localStorage`: applies `'dark'` when stored as `'dark'`, defaults to `'light'` when empty/invalid, and defaults gracefully to `'light'` without throwing if `localStorage.getItem` throws (e.g., private browsing).

- [ ] **Step 2: Run test to verify it fails**

Run: `PATH="/opt/homebrew/bin:$PATH" npm test -- tests/theme-init.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `public/theme-init.js`, `src/styles/global.css`, `public/favicon.svg`, and `public/og-card.png`**

- `public/theme-init.js`: tiny IIFE loaded via `<script is:inline src="/theme-init.js"></script>` in `<head>` (keeps CSP `script-src 'self'` strict with zero `'unsafe-inline'`).
- `src/styles/global.css`: Tailwind CSS v4 `@import "tailwindcss";` + `@theme` design tokens matching Concept 14 Light (`#FAF9F7`, `#FFFFFF`, `#141416`, `#2563EB`) and Dark (`#0C0C0E`, `#141417`, `#F5F5F7`, `#3B82F6`), verified WCAG AA contrast tokens (`>= 4.5:1` text / `>= 3:1` controls), visible `:focus-visible` outlines, skip-to-content utility, and `prefers-reduced-motion` guard.
- `public/favicon.svg`: clean cobalt-dot monogram mark; generate crisp `1200×630` `public/og-card.png` matching the Light card design (using local portrait + name + role + 4 live domains).

- [ ] **Step 4: Implement `BaseLayout.astro`, section components, and routes**

- `BaseLayout.astro`: `<html lang="en">`, canonical URL (`https://michaelrygiel.com/`), `<meta name="description">`, complete OpenGraph + Twitter Card tags pointing to `https://michaelrygiel.com/og-card.png`, `JSON-LD` `Person` + `WebSite` structured data (strictly public info, `sameAs` LinkedIn & GitHub), favicon + apple-touch-icon, external `/theme-init.js`, and visible-on-focus `Skip to main content` link (`href="#main"`).
- `TopBar.astro`: sticky `48px` mobile / `56px` desktop header (`Projects`, `Work`, and Light/Dark toggle button wired via bundled Astro module script updating `data-theme` + `localStorage('mr-theme')` + `aria-pressed`).
- `HeroCard.astro`: Astro `<Image>` portrait (`src/assets/personal.jpg`, WebP/AVIF, `fetchpriority="high"`, `width={84}`, `height={84}` desktop / `58px` mobile), `<h1>Michael Rygiel</h1>`, subhead, human bio, 3-col mobile CTA row (`LinkedIn`, `GitHub`, `Email` with `>= 44px` tap height), and quiet career trust strip (`Google Cloud · ChromeOS · FordLabs · SoarTech · U-M '18`).
- `BuildsGrid.astro`: Symmetrical 2×2 desktop / 1-col mobile grid rendering the 4 `BUILDS` cards, mounting `TradeCheckPreview` with `client:load` (above the fold on mobile!) and the other 3 islands with `client:visible`.
- `ExperienceTimeline.astro`, `EducationSkills.astro`, `SiteFooter.astro` (copyright + `Personal site. Projects and views are my own.` + LinkedIn/GitHub/Email).
- Pages: `index.astro`, `404.astro`, `projects.astro` (`meta refresh` + JS fallback link to `/#projects`), `about.astro` (`meta refresh` + JS fallback link to `/#work`).

- [ ] **Step 5: Run tests and full production build**

Run: `PATH="/opt/homebrew/bin:$PATH" npm test && PATH="/opt/homebrew/bin:$PATH" npm run build`
Expected: All Vitest suites PASS; `dist/index.html`, `dist/404.html`, `dist/projects/index.html`, `dist/about/index.html`, `dist/sitemap-index.xml`, `dist/covid-map/index.html`, and `dist/og-card.png` exist.

- [ ] **Step 6: Commit**

```bash
git add public/theme-init.js public/favicon.svg public/og-card.png src/ tests/theme-init.test.ts
git commit -m "feat: build Live App Showcase Astro layout, theme system, SEO/a11y, and routes"
```

---

### Task 6: Security Headers (`public/_headers`), `robots.txt`, CI Workflow, `AGENTS.md` & Update Templates

**Files:**
- Create: `public/_headers`, `public/robots.txt`, `AGENTS.md`, `docs/templates/add-project.md`, `docs/templates/update-role.md`
- Modify/Clean: `.github/workflows/*` (based on Task 1 inspection)
- Test: `tests/security-headers.test.ts`

**Interfaces:**
- Consumes: `public/covid-map/index.html` (inspected for external script/data hosts), `src/data/site.ts` schema.
- Produces: Verified Cloudflare Workers static security headers (`dist/_headers`), `dist/robots.txt`, repo-level `AGENTS.md`, reusable update templates under `docs/templates/`.

- [ ] **Step 1: Inspect `public/covid-map/index.html` and built `dist/index.html` inline scripts, then write failing security-header test (`tests/security-headers.test.ts`)**

Inspect every `<script>`, `<link>`, and fetch URL in `public/covid-map/index.html` (and any local JS under `public/covid-map/`), AND inspect any Astro-generated inline `<script>` tags in `dist/index.html` (such as Astro's `astro-island` custom-element bootstrap) so their exact `'sha256-...'` hashes are included in `script-src` alongside `'self'` (no `'unsafe-inline'` or `'unsafe-eval'`). Write `tests/security-headers.test.ts` pinning Review Focus #3:
- `public/_headers` defines `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, and `Content-Security-Policy` under `/*` (main-site CSP has `script-src 'self'` + exact SHA-256 hash(es) for Astro's island bootstrap if present, with zero `'unsafe-inline'` or `'unsafe-eval'`).
- `public/_headers` defines `X-Robots-Tag: noindex` for `https://*.workers.dev/*` and immutable caching for `/_astro/*`.
- Every external origin referenced in `public/covid-map/index.html` is explicitly permitted by the `/covid-map/*` CSP block in `public/_headers`.
- `public/robots.txt` declares `Sitemap: https://michaelrygiel.com/sitemap-index.xml`.

- [ ] **Step 2: Run test to verify it fails**

Run: `PATH="/opt/homebrew/bin:$PATH" npm test -- tests/security-headers.test.ts`
Expected: FAIL.

- [ ] **Step 3: Create `public/_headers`, `public/robots.txt`, `AGENTS.md`, and `docs/templates/*`**

- `public/_headers`: Strict global security headers + scoped `/covid-map/*` CSP override + `/_astro/*` immutable cache + `*.workers.dev` `noindex`.
- `public/robots.txt`: Allow all crawlers, point to `https://michaelrygiel.com/sitemap-index.xml`.
- `AGENTS.md`: Concise maintenance handbook for Michael and coding agents covering directory map, `src/data/site.ts` schema, exact recipes for bio/role/project edits, hard privacy guardrails, the full `Wikipedia:Signs of AI writing` (`WP:AISIGNS`) checklist, security-header & `/covid-map/` rules, and exact Node 22 build/test/deploy commands.
- `docs/templates/add-project.md` and `docs/templates/update-role.md`: Copy-paste TypeScript snippets + quick verification checklist.
- Create `.github/workflows/deploy.yml` (triggered on `push` to `main` + `workflow_dispatch`, Node 22, `npm ci`, `npm test`, `npm run build`, and `cloudflare/wrangler-action@v3` deploying to `michaelrygiel-com` using `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`), and remove legacy `.github/workflows/aws-s3-sync.yml` if present.

- [ ] **Step 4: Run full test suite & build**

Run: `PATH="/opt/homebrew/bin:$PATH" npm test && PATH="/opt/homebrew/bin:$PATH" npm run build`
Expected: PASS; `dist/_headers` and `dist/robots.txt` present.

- [ ] **Step 5: Commit**

```bash
git add public/_headers public/robots.txt AGENTS.md docs/templates/ .github/ tests/security-headers.test.ts
git commit -m "feat: add security headers, robots.txt, AGENTS.md, and update templates"
```

---

### Task 7: End-to-End Visual, Mobile (`390×780`), `/covid-map/` & Lighthouse SEO/A11y Verification

**Files:**
- Verify only (fix any visual, a11y, CSP, or SEO findings inline and re-run `npm test && npm run build`)

**Interfaces:**
- Consumes: Built `dist/` served locally via `astro preview` / `wrangler dev`.
- Produces: Verified desktop (`1440×860`) + mobile (`390×780` & `360×780`) screenshots, Lighthouse SEO/Accessibility/Best Practices/Performance scores, verified `/covid-map/` + legacy redirects + zero console/CSP errors.

- [ ] **Step 1: Serve production `dist/` locally**

Start local preview server against `dist/` (e.g. `PATH="/opt/homebrew/bin:$PATH" npx astro preview --host 127.0.0.1 --port 4322`, or `wrangler dev --local` to validate Workers static asset `_headers` parsing directly).

- [ ] **Step 2: Run Chrome DevTools MCP desktop & mobile visual + interactive QA**

Pinning Review Focus #5:
- Desktop `1440×860` (Light & Dark themes): verify symmetrical 2×2 grid, zero console/hydration errors, zero horizontal overflow, toggle all 4 widgets (`Dynasty`/`Redraft` + add-on, `NFL`/`CFB`/`NHL`/`MLB` live ticks, `Roll ↻` + tile-strip click, `Apr '20`/`Jul '20`/`Nov '20` + state click/keyboard).
- Mobile `390×780` & `360×780`: assert `document.documentElement.scrollWidth <= window.innerWidth`, verify headshot + name + role/company/city + bio + 3 CTA buttons + trust strip + top `Fantasy Co-Captain` preview card sit inside `y < 780` without scrolling, and assert `el.scrollWidth <= el.clientWidth` on `.fcc-asset-name` labels (zero ellipsis clipping).
- Verify `/covid-map/` loads cleanly with zero CSP/console errors, `/projects` redirects to `/#projects`, `/about` redirects to `/#work`, and `/missing-page` renders the custom 404 page.

- [ ] **Step 3: Run Chrome DevTools Lighthouse audit (SEO, Accessibility, Best Practices, Performance)**

Run `lighthouse_audit` against the local production build; resolve any Accessibility, SEO, or Best Practices finding below 95 and re-verify.

- [ ] **Step 4: Run final automated check suite & clean up preview servers**

Run:
```bash
PATH="/opt/homebrew/bin:$PATH" npm test && PATH="/opt/homebrew/bin:$PATH" npm run typecheck && PATH="/opt/homebrew/bin:$PATH" npm run build
```
Stop any temporary local preview servers (including the old scratch concept server `task-260`) and check `git status` + `git log --oneline`.

- [ ] **Step 5: Present verified branch + ready-to-apply live deploy / Cloudflare TLS 1.2 + HSTS + `www`→apex checklist**

Report exact test output, Lighthouse scores, and desktop/mobile verification results, and ask for Michael's final green light before running `wrangler deploy` and applying the 3 live Cloudflare zone HTTPS/HSTS/`www`-redirect settings.
