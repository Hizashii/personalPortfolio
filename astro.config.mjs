import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  output: 'static',
  site: process.env.PUBLIC_SITE_URL,
  integrations: process.env.PUBLIC_SITE_URL ? [sitemap({filter:(page)=>!page.includes('/styleguide')})] : [],
  vite: { plugins: [tailwindcss()] },
});
