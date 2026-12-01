import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://live.manora-photo.fr',
  integrations: [sitemap({ filter: (page) => !page.includes('/soutenance') })],
});
