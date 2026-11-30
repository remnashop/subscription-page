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
  "cabinetUrl": "https://cabinet.example.com",
  "appearance": {
    "brandName": "My VPN",
    "logoUrl": "https://example.com/logo.svg",
    "faviconUrl": "https://example.com/favicon.png",
    "primaryColor": "#22d3ee",
    "shaderEnabled": true,
    "shaderBase": "#12101a",
    "shaderTones": ["#172028", null, null]
  }
}
```

- `renewUrl`, `botUrl`: the buttons on an expired, limited or disabled subscription. Without `renewUrl`, renewing opens the cabinet's purchase page (`cabinetUrl` + `/purchase`); without `botUrl`, the bot button opens the shop's bot, as the cabinet's sign-in knows it.
- `cabinetUrl`: the web cabinet's address. The page takes the cabinet's look through it (Dashboard → Settings → Appearance → Cabinet): name, logo, accent, shader colors and switch. Only the cabinet's public address shows to customers, never the dashboard's. Add the subscription page's address to the shop's `APP_ORIGINS`, or the browser refuses the request and the page keeps its defaults. A browser that saw the cabinet's look before shows it at once and refreshes it in the background; a first visit waits for the cabinet at most 2 seconds. While the cabinet is down, a returning browser keeps the look from its last visit, a new one gets the defaults.
- `appearance`: the same fields set by hand; each one set here wins over the cabinet's. Logos are tried in order (yours, the cabinet's, the panel config's) until one loads. The brand name also titles the browser tab, the favicon replaces the tab icon, the shader's base colours the phone's browser bar. A field that isn't a valid colour, link or flag is ignored. A missing shader tone is derived from the base, a missing base from the accent.

## Develop

```bash
npm install
npm run dev     # a made-up subscription; ?status=EXPIRED|LIMITED|DISABLED|none
npm test
npm run build   # dist/ is the frontend folder
```
