# michaelrygiel.com

Personal site for Michael Rygiel built with **Astro 5**, **React 19 Islands**, **Tailwind CSS v4**, **Motion**, and **Lucide Icons**, deployed as static assets on **Cloudflare Workers** (`michaelrygiel-com`).

## Local Development

Requires **Node `>= 20`** (see `.nvmrc`).

```bash
npm install
npm run dev
```

## Verification & Build

```bash
npm run typecheck
npm test
npm run build
```

## Updating Content

All site copy, links, experience, education, tools, and interactive preview datasets live in `src/data/site.ts`. See:

- [AGENTS.md](./AGENTS.md) — Architecture, privacy boundaries, `WP:AISIGNS` anti-AI writing rules, security headers, and deploy steps.
- [docs/templates/add-project.md](./docs/templates/add-project.md) — Template for adding or updating a featured build.
- [docs/templates/update-role.md](./docs/templates/update-role.md) — Template for updating your current role, bio, or experience timeline.

## Deployment (GitHub Actions CI + Cloudflare Workers Builds)

- **GitHub Actions (`.github/workflows/deploy.yml`):** Runs `npm run typecheck`, `npm test`, `npm run build`, and `npm run deploy:dry-run` on every PR and push to `main`.
- **Cloudflare Workers Builds (`michaelrygiel-com`):** Connected directly to this repository for automatic PR preview builds and automatic production deploys on merge to `main` (uses Node `22` per `.nvmrc`).

