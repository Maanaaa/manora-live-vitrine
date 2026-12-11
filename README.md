# Manora Live · site vitrine

Site de présentation de Manora Live, la borne photo connectée de Manora : brique 4 (front de présentation) de la SAÉ fil rouge IoT, BUT MMI 3, IUT Clermont Auvergne.

Astro, site statique, charte Manora.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # site statique dans dist/ (sitemap et robots.txt inclus)
npm run preview  # http://localhost:4321, sert dist/
```

## Pages

- `/` : présentation, parcours d'un invité, capteurs et règles, architecture, technique (briques, matériel, dépôts), RGPD, galerie, démo, FAQ, contact
- `/installation` : documentation d'installation de la borne
- `/soutenance` : support de soutenance (diapositives, non indexé, hors sitemap)

## Support de soutenance

`/soutenance` reprend le contenu de la vitrine en 12 diapositives 16:9 (1920 × 1080, mises à l'échelle de la fenêtre) : titre, constat, réponse, parcours d'un invité, appareils et règles, architecture, app et ses trois modes, temps réel, back-office, RGPD, démo, questions. La page n'a ni en-tête ni pied de page du site, porte `noindex, nofollow` et est exclue du sitemap.

- Clavier : `→`, `Espace` ou `Page suivante` pour avancer ; `←` ou `Page précédente` pour reculer ; `Début` et `Fin` pour la première et la dernière diapositive. Balayage au doigt sur tablette.
- Lien direct vers une diapositive : `/soutenance#6`.
- Sans animations si « réduire les animations » est activé ; à l'impression, une diapositive par page, fonds imprimés, sans la navigation.
- PDF : [`docs/soutenance/manora-live-soutenance.pdf`](docs/soutenance/manora-live-soutenance.pdf) (12 pages, 1920 × 1080).

Régénérer le PDF : `npm run build && npm run preview`, puis imprimer `http://localhost:4321/soutenance` depuis Chrome (« Enregistrer au format PDF », marges aucune, graphiques d'arrière-plan cochés), ou avec Puppeteer :

```js
await page.goto('http://localhost:4321/soutenance', { waitUntil: 'networkidle0' });
await page.pdf({ path: 'docs/soutenance/manora-live-soutenance.pdf', width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
```

## À compléter

Dans `src/config.ts` :

- `contactEmail` : l'adresse de réservation

## Déploiement

Même chaîne que le back-office (voir [ADR 0001](docs/adr/0001-deploiement.md)) : `https://live.manora-photo.fr`.

- `Dockerfile` : build Astro (`node:24-slim`) puis `nginxinc/nginx-unprivileged` (port 8080, `nginx.conf`).
- `compose.yaml` : conteneur `manora-live-vitrine` sur `127.0.0.1:10017`. En local : `docker compose up -d --build`, puis http://127.0.0.1:10017.
- `.github/workflows/ci.yml` : build, build de l'image, gitleaks. `deploy.yml` : webhook Portainer après CI verte sur `main`.

Mise en service (une fois) :

1. DNS : enregistrement `live` vers le VPS.
2. Nginx du VPS : `live.manora-photo.fr` vers `127.0.0.1:10017`, certificat Let's Encrypt (`certbot --nginx -d live.manora-photo.fr`).
3. Portainer : stack Git `manora-live-vitrine` sur `main` (`compose.yaml`), avec webhook activé.
4. GitHub : secret `PORTAINER_WEBHOOK_URL` (URL du webhook) dans le dépôt.

Ensuite, chaque fusion sur `main` redéploie le site.

## Suivi des erreurs

Les erreurs du navigateur partent dans GlitchTip (`https://monitor.theo-manya.fr`, intégration `@sentry/astro`, réglages dans `src/lib/sentry/`), sans adresse IP, cookies ni paramètres d'URL. Rien n'est envoyé en local (`localhost`, adresses privées) ; aucun jeton n'est nécessaire au build. Détails dans l'[ADR 0002](docs/adr/0002-suivi-des-erreurs.md).

## Vidéo de démonstration

`public/demo-manora-live.mp4` : la vidéo de présentation (1 min 19, 1920 × 1080, voix off Oktavia de clip.okto.it), animée avec Remotion dans `video-promo/`. Image d'attente : `public/demo-manora-live-poster.jpg`, tirée de la vidéo. Les deux chemins sont réglés dans `src/config.ts` (`demoVideo`, `demoPoster`) ; `demoVideo` vide réaffiche l'encart « bientôt disponible ».

## Lighthouse

Mesuré en local sur le build (`npm run preview`, Chrome headless, Lighthouse 12+). Rapports HTML dans [`docs/lighthouse/`](docs/lighthouse/).

| Page d'accueil | Performance | Accessibilité | Bonnes pratiques | SEO |
| --- | --- | --- | --- | --- |
| [Mobile](docs/lighthouse/accueil-mobile.report.html) | 96 | 96 | 100 | 100 |
| [Bureau](docs/lighthouse/accueil-desktop.report.html) | 99 | 96 | 100 | 100 |

Reste signalé : le contraste de textes à l'état « avant apparition » des animations au défilement (ils atteignent leur couleur finale en défilant). À refaire sur l'URL publique une fois déployé.

## Charte et motion

- Couleurs et typo dans `src/styles/global.css` : Plus Jakarta Sans (fichier variable du site Manora, servi en local depuis `public/fonts/`, sans Google Fonts).
- Le pictogramme du logo est redessiné en SVG (`src/components/Mark.astro`) pour pouvoir l'animer.
- Les animations sont en CSS et en JS natif (`src/scripts/motion.ts`), sans bibliothèque. Elles se coupent si le visiteur a activé « réduire les animations ».
- Les photos de soirée dans les animations sont des illustrations (`Snap.astro`) : pas de vraies photos d'invités sur le site.

## Usage de l'IA

Claude Code (Anthropic) a servi d'assistant de développement pour ce dépôt : structure du projet Astro, intégration des sections, animations CSS/JS et vérifications (captures d'écran, Lighthouse). Le contenu, les choix de produit et la charte viennent de Manora. Aucun secret n'a été partagé avec l'outil.
