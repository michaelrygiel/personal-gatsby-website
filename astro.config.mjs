import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import {
  buildSecurityHeaders,
  extractInlineScriptHashes,
} from './src/lib/security-headers';

function cloudflareSecurityHeaders() {
  return {
    name: 'cloudflare-security-headers',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const mainHtmlFiles = [
          'index.html',
          '404.html',
          join('projects', 'index.html'),
          join('about', 'index.html'),
        ];

        const hashes = new Set();
        for (const rel of mainHtmlFiles) {
          const abs = join(outDir, rel);
          if (!existsSync(abs)) continue;
          const html = readFileSync(abs, 'utf8');
          for (const h of extractInlineScriptHashes(html)) {
            hashes.add(h);
          }
        }

        const covidHtmlPath = join(outDir, 'covid-map', 'index.html');
        const covidHtml = existsSync(covidHtmlPath)
          ? readFileSync(covidHtmlPath, 'utf8')
          : '';

        const headersContent = buildSecurityHeaders([...hashes], covidHtml);
        writeFileSync(join(outDir, '_headers'), headersContent, 'utf8');
        logger.info(`Generated dist/_headers with ${hashes.size} CSP script hash(es)`);
      },
    },
  };
}

export default defineConfig({
  site: 'https://michaelrygiel.com',
  output: 'static',
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.endsWith('/projects/') && !page.endsWith('/about/'),
    }),
    cloudflareSecurityHeaders(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
