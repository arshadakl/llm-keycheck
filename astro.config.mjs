import sitemap from '@astrojs/sitemap';
import vue from '@astrojs/vue';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { SITE } from './src/lib/site';

// Static build for Cloudflare Pages. The API lives in `functions/` as Pages Functions.
export default defineConfig({
  site: SITE.url,
  // Pages serves `about/index.html` at `/about/`, so links and canonicals use that form.
  trailingSlash: 'always',
  integrations: [vue(), sitemap()],
  markdown: {
    shikiConfig: { theme: 'github-dark-default' },
  },
  vite: {
    plugins: [tailwindcss()],
    // `astro dev` does not run Pages Functions; forward API calls to `npm run dev:api`.
    server: { proxy: { '/api': 'http://127.0.0.1:8788' } },
  },
});
