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
- Title, logo and support link: the config's branding settings, unless the look below names others.
- Everything else goes in `assets/remnashop.json` next to the page (frontend only: in the unzipped folder; image: mount the file to `/opt/app/frontend/assets/remnashop.json`). Every key is optional:

```json
{
  "renewUrl": "https://cabinet.example.com/purchase",
  "botUrl": "https://t.me/your_bot",
  "shopUrl": "https://shop.example.com",
  "appearance": {
    "brandName": "My VPN",
    "logoUrl": "https://example.com/logo.svg",
    "primaryColor": "#22d3ee",
    "shaderEnabled": true,
    "shaderBase": "#12101a",
    "shaderTones": ["#172028", null, null]
  }
}
```

- `renewUrl`, `botUrl`: the buttons on an expired, limited or disabled subscription.
- `shopUrl`: the shop's API address (its `APP_DOMAIN`). The page takes the web cabinet's look from it (Dashboard → Settings → Appearance → Cabinet): name, logo, accent, shader colors and switch. Add the subscription page's address to the shop's `APP_ORIGINS`, or the browser refuses the request and the page keeps its defaults.
- `appearance`: the same fields set by hand; each one set here wins over the shop's. A missing shader tone is derived from the base, a missing base from the accent.

## Develop

```bash
npm install
npm run dev     # a made-up subscription; ?status=EXPIRED|LIMITED|DISABLED|none
npm test
npm run build   # dist/ is the frontend folder
```
