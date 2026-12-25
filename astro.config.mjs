import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://michaelrygiel.com',
  output: 'static',
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.endsWith('/projects/') && !page.endsWith('/about/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
