import { describe, expect, it } from "vitest";

import { linkToOpen, opener } from "./telegram";

const PAGE = "https://sub.example/abc#tgWebAppPlatform=android";

describe("opener", () => {
  it("sends external https links to the browser and t.me to Telegram", () => {
    expect(opener("https://apps.apple.com/app/happ/id1", PAGE)).toEqual({ event: "web_app_open_link", data: { url: "https://apps.apple.com/app/happ/id1" } });
    expect(opener("https://t.me/shop_bot?start=x", PAGE)).toEqual({ event: "web_app_open_tg_link", data: { path_full: "/shop_bot?start=x" } });
  });

  it("sends an app scheme to the browser, onto this page", () => {
    const link = "neix://add/https://sub.example/abc";
    const target = opener(link, PAGE);
    expect(target).toEqual({ event: "web_app_open_link", data: { url: `https://sub.example/abc#open=${encodeURIComponent(link)}` } });
    expect(linkToOpen(new URL((target!.data as { url: string }).url).hash)).toBe(link);
  });

  it("leaves plain http and the page's own links to the webview", () => {
    expect(opener("http://example.com", PAGE)).toBeNull();
    expect(opener("https://sub.example/abc", PAGE)).toBeNull();
    expect(opener("/abc", PAGE)).toBeNull();
  });
});

describe("linkToOpen", () => {
  it("reads only its own fragment", () => {
    expect(linkToOpen("#tgWebAppPlatform=ios")).toBeNull();
    expect(linkToOpen("#open=%E0")).toBeNull();
    expect(linkToOpen("#open=")).toBeNull();
  });
});
