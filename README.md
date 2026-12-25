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

## Deployment (GitHub Actions + Cloudflare Workers)

Pushing to `main` triggers `.github/workflows/deploy.yml`, which runs `typecheck`, `test`, and `build`, then deploys `dist/` to Cloudflare Workers via `cloudflare/wrangler-action@v3`.

Configure two repository secrets in GitHub (`Settings → Secrets and variables → Actions`):

- `CLOUDFLARE_API_TOKEN` (Cloudflare API token with **Workers Scripts: Edit** permission)
- `CLOUDFLARE_ACCOUNT_ID` (`7c865466d079b63598db19016f637614`)
