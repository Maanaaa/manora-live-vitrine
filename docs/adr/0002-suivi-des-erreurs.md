# ADR 0002 — Suivi des erreurs avec GlitchTip

- Statut : accepté
- Date : 2026-12-11

## Contexte

Une erreur JavaScript chez un visiteur (animations, support de soutenance, détection de la main levée) passait inaperçue. Théo héberge GlitchTip sur `https://monitor.theo-manya.fr`, compatible avec les SDK Sentry. Le site Manora (manora-photo.fr) l'utilise déjà avec `@sentry/astro`.

## Décision

- Intégration `@sentry/astro` dans `astro.config.mjs`, reprise du site Manora et adaptée au site statique : SDK du navigateur seulement (`enabled: { client: true, server: false }`), initialisé par `src/lib/sentry/client.config.ts` et regroupé par Vite dans `/_astro/` (aucun script tiers).
- DSN public inscrit dans `src/lib/sentry/shared.ts`, remplaçable au build par `PUBLIC_SENTRY_DSN`.
- Environnement déduit du nom d'hôte (`environmentFromHost`) : `prep-…` → `prep`, `demo-…` → `demo`, poste local ou adresse privée → `development` (aucun envoi), sinon `production`.
- Données collectées au minimum (`dataCollection`) : ni IP ni utilisateur, ni cookies, ni corps de requête, ni paramètres d'URL, ni variables locales ; seuls les en-têtes `host`, `x-forwarded-host` et `user-agent` sont gardés.
- Transactions classiques (`traceLifecycle: 'static'`), échantillonnées à 10 %. Ni Replay, ni profilage, ni feedback.
- Ni envoi de sourcemaps, ni release, ni télémétrie : le build n'a besoin ni de réseau ni de jeton.

## Conséquences

- Les erreurs du site public arrivent dans le projet GlitchTip de la vitrine, sans donnée personnelle.
- Chaque page charge un script de plus (environ 57 Ko compressés).
- Si une CSP est ajoutée un jour (nginx du conteneur ou du VPS), elle doit autoriser `https://monitor.theo-manya.fr` dans `connect-src`.
