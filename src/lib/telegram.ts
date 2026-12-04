// Telegram passes its launch parameters in the hash the page is opened with
const IN_MINI_APP = location.hash.includes("tgWebAppPlatform");

type Opener = { event: "web_app_open_link"; data: { url: string } } | { event: "web_app_open_tg_link"; data: { path_full: string } };

/** How the Mini App hands a link to Telegram; null for one the webview follows itself (same page, app schemes). */
export function opener(href: string, origin: string): Opener | null {
  let url: URL;
  try {
    url = new URL(href, origin);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.origin === origin) return null;
  // t.me belongs to Telegram itself; open_link would bounce it through the browser
  if (url.host === "t.me") return { event: "web_app_open_tg_link", data: { path_full: url.pathname + url.search } };
  return { event: "web_app_open_link", data: { url: url.href } };
}

function postEvent({ event, data }: Opener): void {
  // web clients run the app in an iframe, the others inject a proxy
  if (window.parent !== window) {
    window.parent.postMessage(JSON.stringify({ eventType: event, eventData: data }), "https://web.telegram.org");
    return;
  }
  const proxy = (window as { TelegramWebviewProxy?: { postEvent(event: string, data: string): void } }).TelegramWebviewProxy;
  proxy?.postEvent(event, JSON.stringify(data));
}

/** Inside a Mini App some clients ignore target="_blank": external links go through Telegram instead. */
export function routeLinksThroughTelegram(): void {
  if (!IN_MINI_APP) return;
  document.addEventListener("click", (e) => {
    const anchor = (e.target as Element | null)?.closest?.("a[href]");
    const target = anchor && opener(anchor.getAttribute("href")!, location.origin);
    if (!target) return;
    e.preventDefault();
    postEvent(target);
  });
}
