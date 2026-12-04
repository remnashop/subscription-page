import { describe, expect, it } from "vitest";

import { opener } from "./telegram";

const ORIGIN = "https://sub.example";

describe("opener", () => {
  it("sends external https links to the browser and t.me to Telegram", () => {
    expect(opener("https://apps.apple.com/app/happ/id1", ORIGIN)).toEqual({ event: "web_app_open_link", data: { url: "https://apps.apple.com/app/happ/id1" } });
    expect(opener("https://t.me/shop_bot?start=x", ORIGIN)).toEqual({ event: "web_app_open_tg_link", data: { path_full: "/shop_bot?start=x" } });
  });

  it("leaves app schemes, plain http and the page's own links to the webview", () => {
    expect(opener("happ://add/https://sub.example/abc", ORIGIN)).toBeNull();
    expect(opener("http://example.com", ORIGIN)).toBeNull();
    expect(opener("https://sub.example/abc", ORIGIN)).toBeNull();
    expect(opener("/abc", ORIGIN)).toBeNull();
  });
});
