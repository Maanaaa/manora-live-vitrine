# ADR 0001 — Déploiement sur live.manora-photo.fr

- Statut : accepté
- Date : 2026-12-01

## Contexte

La vitrine doit être publique en HTTPS, à côté de l'API (`api.live.manora-photo.fr`) et du back-office (`admin.live.manora-photo.fr`), avec le même déploiement continu (Portainer sur le VPS Contabo).

## Décision

- Image Docker en deux étapes : build Astro (`node:24-slim`), puis site statique servi par `nginxinc/nginx-unprivileged:1.29-alpine` (port 8080, sans root). `nginx.conf` : cache long sur `/_astro/` et `/fonts/`, pas de cache sur les pages, page 404.
- `compose.yaml` : conteneur `manora-live-vitrine` sur `127.0.0.1:10017` (le back-office est sur 10016).
- `site` d'Astro vaut `https://live.manora-photo.fr` (canonical, Open Graph, sitemap, robots.txt).
- Stack Portainer Git `manora-live-vitrine` sur `main` ; `.github/workflows/deploy.yml` appelle son webhook (secret `PORTAINER_WEBHOOK_URL`) une fois la CI réussie.
- Nginx du VPS : `live.manora-photo.fr` → `127.0.0.1:10017`, certificat Let's Encrypt (certbot).
- CI : build, build de l'image, gitleaks.

## Conséquences

- Chaque fusion sur `main` redéploie la vitrine après CI verte.
- Prérequis hors dépôt : enregistrement DNS `live`, vhost nginx + certificat, stack Portainer et secret du webhook.
