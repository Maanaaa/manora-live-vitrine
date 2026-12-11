// Suivi d'erreurs GlitchTip (compatible avec les SDK Sentry) : réglages du navigateur.
// Le DSN est public : il peut figurer dans le code. PUBLIC_SENTRY_DSN le remplace au build.
export const DEFAULT_SENTRY_DSN = 'https://5a67322fcf02462cbeaa1c9e298f2ddb@monitor.theo-manya.fr/19';

// Données collectées. Le SDK 11 a remplacé `sendDefaultPii` par `dataCollection`, dont les valeurs
// par défaut envoient cookies, en-têtes, corps de requête, paramètres d'URL et variables locales.
// On ne garde que l'hôte et le navigateur.
export const SENTRY_DATA_COLLECTION = {
  userInfo: false, // ni adresse IP ni utilisateur
  cookies: false,
  httpHeaders: { request: { allow: ['host', 'x-forwarded-host', 'user-agent'] }, response: false },
  httpBodies: [],
  urlQueryParams: false,
  stackFrameVariables: false
};

export type SentryEnvironment = 'prep' | 'demo' | 'development' | 'production';

// Plages IPv4 privées, de bouclage, lien-local et « toutes interfaces ».
const PRIVATE_IPV4 = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^169\.254\./,
  /^0\.0\.0\.0$/
];

// Retire le port et les crochets IPv6 d'un nom d'hôte ou d'un en-tête Host.
function normalizeHostname(value: string): string {
  let host = value.trim().toLowerCase();
  if (host.startsWith('[')) {
    const end = host.indexOf(']');
    return end > 0 ? host.slice(1, end) : host.slice(1);
  }
  // Une seule occurrence de « : » : nom d'hôte ou IPv4 suivi d'un port.
  if (host.split(':').length === 2) host = host.split(':')[0];
  return host.replace(/\.$/, '');
}

function isLocalHostname(host: string): boolean {
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return true;
  if (PRIVATE_IPV4.some((range) => range.test(host))) return true;
  if (host.includes(':')) {
    // IPv6 : bouclage, adresses uniques locales (fc00::/7) et lien-local (fe80::/10).
    return host === '::1' || host === '::' || /^f[cd][0-9a-f]{2}:/.test(host) || /^fe[89ab][0-9a-f]:/.test(host);
  }
  return false;
}

/**
 * Déduit l'environnement Sentry du nom d'hôte, sans configuration de déploiement :
 * prep-… → prep, demo-… → demo, poste local ou réseau privé → development, sinon production.
 */
export function environmentFromHost(hostname: string | null | undefined): SentryEnvironment {
  const host = normalizeHostname(hostname ?? '');
  if (host.startsWith('prep-')) return 'prep';
  if (host.startsWith('demo-')) return 'demo';
  if (isLocalHostname(host)) return 'development';
  return 'production';
}
