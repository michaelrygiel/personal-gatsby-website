# Template: Add or Update a Featured Build

Use this template when adding a new public project to `michaelrygiel.com`.

## 1. Add the build entry in `src/data/site.ts`

1. Add the new slug to the `BuildId` union type:
   ```ts
   export type BuildId =
     | 'fantasy-co-captain'
     | 'how-long-has-it-been-since'
     | 'rlgdle'
     | 'covid-map'
     | 'your-new-project';
   ```
2. Add the item to `BUILDS`:
   ```ts
   {
     id: 'your-new-project',
     title: 'Project Name',
     status: 'Live', // or 'Live Archive'
     statusTone: 'live', // or 'archive'
     description:
       'One or two plain sentences describing what the app does and who it is for.',
     stack: ['TypeScript', 'Cloudflare Workers'],
     href: 'https://yourproject.com',
     domainLabel: 'yourproject.com',
     year: '2026',
     external: true,
   },
   ```

## 2. Mount a preview stage in `src/components/BuildsGrid.astro`

- **Option A (Interactive React island):** Create `src/components/previews/YourProjectPreview.tsx`, wrap any Motion animations in `<MotionConfig reducedMotion="user">`, keep pure math in `src/lib/widgets.ts` with Vitest tests, and mount it with `client:visible` inside `BuildsGrid.astro`.
- **Option B (Lightweight static preview):** Render a zero-JS Astro preview card inside `BuildsGrid.astro` using the same `rounded-[14px] min-h-[188px] sm:min-h-[212px]` stage frame.

## 3. Update tests & check copy

- Update the expected build ID list in `tests/site-copy.test.ts`.
- Run:
  ```bash
  npm run typecheck && npm test && npm run build
  ```
- Quick checklist before committing:
  - [ ] Plain human copy (passes `WP:AISIGNS` check in `AGENTS.md`, no em-dashes, no buzzwords).
  - [ ] Public project only (no confidential work details).
  - [ ] External link uses `https://` and opens cleanly.
  - [ ] Checked desktop (`1440×860`) and mobile (`390×780`) in both Light and Dark themes.
