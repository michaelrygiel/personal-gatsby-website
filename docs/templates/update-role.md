# Template: Update Career Role, Bio, or Experience

Use this template when changing jobs, titles, cities, or adding a public work link.

## 1. Update current role & hero bio in `src/data/site.ts`

```ts
export const SITE: SiteConfig = {
  ...
  role: 'Your Current Title',
  company: 'Your Company',
  location: 'City, ST',
  title: 'Michael Rygiel | Your Current Title, Your Company',
  description: 'One plain sentence summarizing your role and live projects.',
  bio: 'One or two plain human sentences. No em-dashes or buzzwords.',
  trustStrip: ['Current Company', 'Google Cloud', 'ChromeOS', 'FordLabs', "U-M '18"],
  ...
};
```

## 2. Add or update the entry in `EXPERIENCE` (`src/data/site.ts`)

1. Remove `current: true` from the previous role and add its end year (e.g. `'2026 – 2028'`).
2. Prepend the new role at the top of `EXPERIENCE`:
   ```ts
   {
     company: 'Company Name',
     role: 'Role Title',
     period: '2027 – Present',
     location: 'City, ST',
     summary: 'One concise sentence using public info only.',
     current: true,
     links: [
       // Optional public docs or press links only
       { label: 'Public Link', href: 'https://example.com' },
     ],
   },
   ```

## 3. Update OpenGraph card & verify

- If your title, company, or bio changed, update `public/og-card.png` and `tests/site-copy.test.ts` (for the bio assertion).
- Run:
  ```bash
  npm run typecheck && npm test && npm run build
  ```
- Quick checklist before committing:
  - [ ] Public info only (no internal team sizes, SWE-hour figures, or non-public metrics).
  - [ ] Zero em-dashes or `WP:AISIGNS` buzzwords.
  - [ ] `390×780` mobile viewport still shows portrait, title/company/city, bio, CTA buttons, trust strip, and top build card without scrolling.
