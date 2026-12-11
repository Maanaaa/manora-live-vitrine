import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import sentry from '@sentry/astro';

export default defineConfig({
  site: 'https://live.manora-photo.fr',
  integrations: [
    sitemap({ filter: (page) => !page.includes('/soutenance') }),
    // Suivi d'erreurs GlitchTip : options d'exécution dans src/lib/sentry/.
    // Site statique : SDK du navigateur seulement. Ni envoi de sourcemaps ni télémétrie :
    // le build n'a besoin ni de réseau ni de jeton.
    sentry({
      clientInitPath: 'src/lib/sentry/client.config.ts',
      enabled: { client: true, server: false },
      sourcemaps: { upload: false, injectDebugIds: false },
      release: { inject: false, create: false, finalize: false, setCommits: false, deploy: false },
      telemetry: false,
    }),
  ],
});
