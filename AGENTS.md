# AGENTS.md — Maintaining `michaelrygiel.com`

Guide for Michael and coding agents making future updates to this site.

## Architecture at a Glance

- **Framework:** Astro 5 (`output: "static"`) + React 19 Islands + Tailwind CSS v4 + Motion + Lucide Icons.
- **Hosting:** Cloudflare Workers Static Assets (`wrangler.jsonc`, Worker `michaelrygiel-com`, serving `./dist`).
- **CI/CD:** `.github/workflows/deploy.yml` runs `typecheck`, `test`, `build`, and `wrangler deploy --dry-run` on every PR and push to `main`. Production deploys and PR preview URLs are handled automatically by **Cloudflare Workers Builds** connected to this repository (ensure `NODE_VERSION=22` is set in Workers Builds variables to match `.nvmrc`).
- **Node version:** Node `>= 20` (pinned to `22` in `.nvmrc`). On Michael's Mac, use Homebrew Node (`/opt/homebrew/bin`) if shell `node` points to nvm v16.

### Key Files

| Path | Responsibility |
| --- | --- |
| `src/data/site.ts` | **Single source of truth** for bio, links, projects, experience, education, core tools, and interactive preview datasets. |
| `src/lib/widgets.ts` | Pure helper functions for Trade Check math, live drought elapsed time, RLGdle non-repeating rolls, and COVID-19 map readouts. |
| `src/components/previews/` | 4 React interactive preview islands (`TradeCheckPreview`, `DroughtCounterPreview`, `RlgdlePreview`, `CovidMapPreview`). |
| `src/components/*.astro` | Zero-JS static layout sections (`TopBar`, `HeroCard`, `BuildsGrid`, `ExperienceTimeline`, `EducationSkills`, `SiteFooter`). |
| `src/layouts/BaseLayout.astro` | SEO metadata (canonical, OpenGraph, Twitter, JSON-LD `Person` + `WebSite`), skip-link, and `/theme-init.js` loader. |
| `src/lib/security-headers.ts` | Generates `dist/_headers` automatically during `astro build` with fresh SHA-256 CSP hashes and scoped `/covid-map/*` rules. |
| `public/covid-map/` | Preserved 2020 D3 COVID-19 map archive — **never delete or break**. |
| `public/theme-init.js` | External blocking script preventing light/dark FOUC without needing `'unsafe-inline'` in CSP. |
| `public/og-card.png` | Static `1200×630` social share preview image. |
| `docs/templates/` | Copy-paste templates for adding a project (`add-project.md`) or updating a role (`update-role.md`). |

---

## Common Updates

1. **Edit bio, links, skills, or copy:** Edit `src/data/site.ts` directly.
2. **Add or update a job role:** Follow `docs/templates/update-role.md`.
3. **Add or remove a project build:** Follow `docs/templates/add-project.md`. If you add a new `BuildId` in `src/data/site.ts`, update `tests/site-copy.test.ts` and mount its preview (or a clean static preview block) in `src/components/BuildsGrid.astro`.
4. **Update portrait photo:** Replace `src/assets/personal.jpg` (square high-res JPEG/PNG; Astro automatically builds AVIF/WebP sizes) and regenerate `public/og-card.png` if the photo or headline changed.

---

## Hard Privacy & Content Rules

Every edit to `src/data/site.ts` MUST obey these rules (automatically checked by `tests/site-copy.test.ts`):

- **Strictly public career details only:** Stick to public LinkedIn titles/dates, public docs, and public press. Never add confidential work metrics (SWE-hour counts, feedback report volumes, internal team/user counts, cost-cut percentages) or phrases like `"internal AI"`.
- **No raw email in visible text:** Keep `mailto:michael.rygiel1@gmail.com` inside `SITE.links.emailHref` only; never print the raw address in rendered copy.
- **Keep the personal disclaimer:** Footer must keep `Personal site. Projects and views are my own.`.
- **Keep `/covid-map/` intact:** Never remove `public/covid-map/` or drop the `/covid-map/*` CSP block in `src/lib/security-headers.ts`.

---

## Anti-AI Writing Rules (`Wikipedia:Signs of AI writing` / `WP:AISIGNS`)

Write like a straightforward human engineer. Before shipping any copy change, check against `https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing`:

1. **No em-dashes (`—`) in site prose.** Use short sentences, commas, or periods.
2. **No promotional puffery or inflated importance.** Avoid words like *pivotal, transformative, comprehensive, testament, tapestry, delve, underscore, vibrant, foster, landscape, craft, frontier, leverage, streamline, 0-to-1, high-signal, agentic workflows, talk shop*.
3. **No negative parallelisms.** Avoid *"Not just X, it's Y"* or *"More than X, it's Y"*.
4. **No forced Rule-of-Three padding.** Do not pad lists to three adjectives/nouns just for cadence.
5. **No superficial `-ing` commentary clauses.** Avoid tacked-on participles like *", highlighting his commitment to..."* or *", underscoring the impact of..."*.
6. **No dramatic trailing periods on headings** and **no bold-lead-in brochure bullets**.

---

## Security, SEO & Accessibility Rules

- **Strict CSP:** Never add `'unsafe-inline'` or `'unsafe-eval'` to the main-site `script-src` in `src/lib/security-headers.ts`. Astro inline scripts are automatically hashed into `dist/_headers` during `npm run build`.
- **External links:** Every `target="_blank"` link must include `rel="noopener noreferrer"`.
- **Accessibility (WCAG 2.2 AA):** Keep `>= 4.5:1` text contrast and `>= 3:1` control contrast in both Light and Dark themes, `>= 44×44px` tap targets where practical, keyboard access on interactive widgets, and `<MotionConfig reducedMotion="user">` on Motion components.
- **Mobile first-glance (`390×780`):** Hero card + top build preview must remain visible without scrolling, with zero horizontal overflow down to `360px`.

---

## Commands

```bash
# Local development (use Node >= 20; on Mac prepend /opt/homebrew/bin if nvm defaults to v16)
npm run dev

# Verification gate (run before every commit or PR)
npm run typecheck
npm test
npm run build

# Dry-run Cloudflare Workers packaging
npm run deploy:dry-run

# Manual deploy (if deploying outside GitHub Actions)
npm run deploy
```
