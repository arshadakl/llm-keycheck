import vue from '@astrojs/vue';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Static build for Cloudflare Pages. The API lives in `functions/` as Pages Functions.
export default defineConfig({
  integrations: [vue()],
  vite: {
    plugins: [tailwindcss()],
    // `astro dev` does not run Pages Functions; forward API calls to `npm run dev:api`.
    server: { proxy: { '/api': 'http://127.0.0.1:8788' } },
  },
});
