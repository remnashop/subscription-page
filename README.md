# Remnashop subscription page

A frontend for [remnawave/subscription-page](https://github.com/remnawave/subscription-page) in the style of the Remnashop web cabinet. The stock backend stays: it picks the app config by the user's external squad, serves the subscription to VPN apps and renders this page for browsers.

Tested with `remnawave/subscription-page` **8.0.1**.

## Install

Either way, the subscription page needs its own domain: its files are served from `/assets` at the root.

**Image**: replace the image in your subscription page's compose file:

```yaml
services:
  remnawave-subscription-page:
    image: ghcr.io/remnashop/subscription-page:latest
```

**Frontend only**: keep the stock image and mount this page over its frontend. Download `remnashop-subpage-<version>.zip` from Releases and unzip it next to the compose file:

```yaml
services:
  remnawave-subscription-page:
    image: remnawave/subscription-page:8.0.1
    volumes:
      - ./remnashop-subpage:/opt/app/frontend:ro
```

Then `docker compose up -d`. Remove the line to go back to the stock page.

## Content

- Apps and steps come from the subscription page config in the Remnawave panel; Remnashop writes them there from its connect guide.
- Title, logo and support link: the config's branding settings.
- Renew and bot buttons for an expired subscription: `assets/remnashop.json` next to the page (frontend only: in the unzipped folder; image: mount the file to `/opt/app/frontend/assets/remnashop.json`):

```json
{ "renewUrl": "https://cabinet.example.com/purchase", "botUrl": "https://t.me/your_bot" }
```

## Develop

```bash
npm install
npm run dev     # a made-up subscription; ?status=EXPIRED|LIMITED|DISABLED|none
npm test
npm run build   # dist/ is the frontend folder
```
