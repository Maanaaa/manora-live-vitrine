// Initialisation Sentry côté navigateur (envoi vers GlitchTip), injectée dans chaque page
// par l'intégration @sentry/astro et regroupée par Vite : aucun script tiers n'est chargé.
// Site statique : il n'y a pas d'initialisation côté serveur.
import * as Sentry from '@sentry/astro';
import { DEFAULT_SENTRY_DSN, SENTRY_DATA_COLLECTION, environmentFromHost } from './shared';

const environment = environmentFromHost(window.location.hostname);

Sentry.init({
  dsn: import.meta.env.PUBLIC_SENTRY_DSN || DEFAULT_SENTRY_DSN,
  environment,
  // Rien n'est envoyé depuis un poste de développement.
  enabled: environment !== 'development',
  integrations: [Sentry.consoleLoggingIntegration({ levels: ['warn', 'error'] })],
  tracesSampleRate: 0.1,
  // Transactions classiques : GlitchTip traite les transactions, pas les spans envoyés en continu (mode « stream » par défaut).
  traceLifecycle: 'static',
  dataCollection: SENTRY_DATA_COLLECTION
});
