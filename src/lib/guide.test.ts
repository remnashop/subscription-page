import { describe, expect, it } from "vitest";

import { addButton, appBuilding, chooseApp, deepLink, detectPlatform, formatBytes, installLinks, splitBlocks } from "./guide";
import type { PanelBlock, PanelButton } from "./panel";

const button = (type: PanelButton["type"], link = "https://x.example"): PanelButton => ({ type, link, text: { en: link } });
const block = (...buttons: PanelButton[]): PanelBlock => ({ title: { en: "t" }, description: { en: "d" }, buttons });

describe("splitBlocks", () => {
  it("puts the install before the first adding block and what follows into done", () => {
    const [install, add, power] = [block(button("external")), block(button("subscriptionLink", "app://{{SUBSCRIPTION_LINK}}")), block()];
    expect(splitBlocks([install, add, power])).toEqual({ install: [install], add: [add], done: [power] });
  });

  it("keeps every block in the install when none adds the subscription", () => {
    const blocks = [block(button("external")), block()];
    expect(splitBlocks(blocks)).toEqual({ install: blocks, add: [], done: [] });
  });
});

describe("installLinks", () => {
  const add = block(button("copyButton", "{{SUBSCRIPTION_LINK}}"));

  it("keeps every store link before the adding block, in order", () => {
    const [play, apk] = [button("external", "https://play.example"), button("external", "https://example/app.apk")];
    expect(installLinks([block(play, apk), add])).toEqual([play, apk]);
  });

  it("keeps only the first link when no block adds the subscription", () => {
    const [store, video] = [button("external", "https://store.example"), button("external", "https://video.example")];
    expect(installLinks([block(store), block(video)])).toEqual([store]);
  });
});

describe("addButton and deepLink", () => {
  it("builds the app link from the template", () => {
    const blocks = [block(button("copyButton", "{{SUBSCRIPTION_LINK}}"), button("subscriptionLink", "happ://add/{{SUBSCRIPTION_LINK}}"))];
    expect(deepLink(addButton(blocks)!.link, "https://sub.example/abc")).toBe("happ://add/https://sub.example/abc");
  });
});

describe("chooseApp", () => {
  const apps = [{ name: "A", blocks: [] }, { name: "B", featured: true, blocks: [] }];
  it("prefers the remembered app, then the featured one", () => {
    expect(chooseApp(apps, "A")?.name).toBe("A");
    expect(chooseApp(apps, "gone")?.name).toBe("B");
  });
});

describe("detectPlatform", () => {
  it.each([
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)", "ios"],
    ["Mozilla/5.0 (Linux; Android 14; Pixel 8)", "android"],
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "windows"],
    ["Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)", "macos"],
  ])("%s → %s", (ua, platform) => expect(detectPlatform(ua)).toBe(platform));

  it("tells an iPad from a Mac by touch", () => expect(detectPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)", 5)).toBe("ios"));
});

describe("formatBytes", () => {
  it("scales to the largest unit", () => {
    expect(formatBytes(0, "en")).toBe("0 B");
    expect(formatBytes(0, "ru")).toBe("0 Б");
    expect(formatBytes(13_314_398_618, "en")).toBe("12.4 GB");
  });
});

describe("appBuilding", () => {
  const happ = { name: "Happ", blocks: [block(button("external"), button("subscriptionLink", "happ://add/{{SUBSCRIPTION_LINK}}"))] };
  const config = { locales: ["en"], brandingSettings: { title: "" }, svgLibrary: {}, platforms: { android: { displayName: { en: "Android" }, apps: [happ] } } };

  it("finds the app only for a link its button builds from this subscription", () => {
    expect(appBuilding(config, "https://sub.example/abc", "happ://add/https://sub.example/abc")).toBe(happ);
    expect(appBuilding(config, "https://sub.example/abc", "happ://add/https://evil.example/x")).toBeUndefined();
    expect(appBuilding(config, "https://sub.example/abc", "https://x.example")).toBeUndefined();
  });
});
