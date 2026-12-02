<div align="center" markdown>

<p align="center">
    <u><b>ENGLISH</b></u> •
    <a href="https://github.com/remnashop/subscription-page/blob/main/README.ru_RU.md"><b>РУССКИЙ</b></a>
</p>

![remnashop subscription page](.github/banner.webp)

**Subscription page for Remnawave in the style of the Remnashop web cabinet.**
**Customers see their subscription, connect their devices step by step and renew it in the cabinet or the bot.**

[![Static Badge](https://img.shields.io/badge/public_group-white?style=social&logo=Telegram&logoColor=blue&logoSize=auto&labelColor=white&link=https%3A%2F%2Ft.me%2Fsn0ups)](https://t.me/remna_shop)
[![Static Badge](https://img.shields.io/badge/remnawave-white?style=social&logo=Telegram&logoColor=blue&logoSize=auto&labelColor=white&link=https%3A%2F%2Ft.me%2Fsnoups)](https://t.me/+xQs17zMzwCY1NzYy)
![GitHub Repo stars](https://img.shields.io/github/stars/remnashop/subscription-page)

<p align="center">
    <br />
    <p align="center">
        <a href="#install">
            <img src="https://img.shields.io/badge/Get%20Started-%E2%86%92-0969da?style=for-the-badge&labelColor=0969da&color=0969da" alt="Get Started" width="200" height="auto">
        </a>
    </p>
    <a href="https://github.com/remnashop/subscription-page/releases">
        <img src="https://img.shields.io/github/v/release/remnashop/subscription-page?label=Latest%20release&style=social" alt="Latest release">
    </a>
</p>
</div>

## About

A frontend for [remnawave/subscription-page](https://github.com/remnawave/subscription-page) in the style of the Remnashop web cabinet. The stock backend stays: it picks the app config by the user's external squad, serves the subscription to VPN apps and renders this page for browsers.

Tested with `remnawave/subscription-page` **8.0.1**.

## Install

Both ways run the same stock backend with this page in front, so the page works the same; they differ in who keeps the two in step. Either way, the subscription page needs its own domain: its files are served from `/assets` at the root.

**Image**: the stock image with this page built in, released as a pair that was tested together. Replace the image in your subscription page's compose file:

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

Here the stock image's version is yours to keep: the page relies on what its backend hands over (the template's variables, the `/assets` route, the app config's format), so move to a newer stock version only once a release of this page says it was tested with it. Updates are manual too: download the new zip and replace the folder.

## Content

- Apps and steps come from the subscription page config in the Remnawave panel; Remnashop writes them there from its connect guide.
- Title, logo and support link: the config's branding settings, unless the look below names others.
- Everything else goes in `assets/remnashop.json` next to the page (frontend only: in the unzipped folder; image: mount the file to `/opt/app/frontend/assets/remnashop.json`). Every key is optional:

```json
{
  "renewUrl": "https://cabinet.example.com/purchase",
  "botUrl": "https://t.me/your_bot",
  "supportUrl": "https://t.me/your_support",
  "cabinetUrl": "https://cabinet.example.com",
  "appearance": {
    "brandName": "My VPN",
    "logoUrl": "https://example.com/logo.svg",
    "faviconUrl": "https://example.com/favicon.png",
    "themeColor": "#12101a",
    "primaryColor": "#22d3ee",
    "shaderEnabled": true,
    "shaderBase": "#12101a",
    "shaderTones": ["#172028", null, null]
  }
}
```

- `renewUrl`: the renew button on an expired or limited subscription; without it, the cabinet's purchase page (`cabinetUrl` + `/purchase`), and without a cabinet, the bot.
- `botUrl`, `supportUrl`: the bot button under the subscription and the support button in the header. Without them, the shop's own (Dashboard → Settings: the bot and the support link), then for support the panel config's.
- `cabinetUrl`: the web cabinet's address. It adds an "open the cabinet" button, and the page takes the shop's look and contacts through it (Dashboard → Settings → Appearance → Cabinet): name, logo, accent, shader colors and switch. Only the cabinet's public address shows to customers, never the dashboard's. Add the subscription page's address to the shop's `APP_ORIGINS`, or the browser refuses the request and the page keeps its defaults. A browser that saw the cabinet's look before shows it at once and refreshes it in the background; a first visit waits for the cabinet at most 2 seconds, and not at all when `appearance` sets the name, logo, accent and shader base (or switches the shader off): the cabinet then fills only what is missing, in the background. While the cabinet is down, a returning browser keeps the look and contacts from its last visit, a new one gets the rest of this list. A restricted shop (Dashboard → Access) hides the bot, cabinet and renew buttons, even ones set here, and keeps support; payments switched off hide renewing.
- `appearance`: the same fields set by hand; each one set here wins over the cabinet's. Logos are tried in order (yours, the cabinet's, the panel config's) until one loads. The brand name also titles the browser tab, the favicon replaces the tab icon, the phone's browser bar takes `themeColor`, else the shader's base. A field that isn't a valid colour, link or flag is ignored. A missing shader tone is derived from the base, a missing base from the accent.

## Develop

```bash
npm install
npm run dev     # a made-up subscription; ?status=EXPIRED|LIMITED|DISABLED|none
npm test
npm run build   # dist/ is the frontend folder
```
