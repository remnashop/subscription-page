import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";

import { LangContext, pluralTranslator, translator } from "../lib/i18n";
import type { AppConfig, PlatformKey, Subscription } from "../lib/panel";
import { Home } from "./Home";

const SUB = {
  username: "rs_1",
  userStatus: "ACTIVE",
  isActive: true,
  daysLeft: 30,
  expiresAt: "2027-06-06T05:38:02.571Z",
  trafficUsedBytes: "0",
  trafficLimitBytes: "0",
  subscriptionUrl: "https://sub.example/abc",
} as Subscription;

function tiles(...keys: PlatformKey[]) {
  const platforms = Object.fromEntries(keys.map((key) => [key, { displayName: { ru: key }, apps: [{ name: "Happ", blocks: [] }] }]));
  const config: AppConfig = { locales: ["ru"], brandingSettings: { title: "" }, svgLibrary: {}, platforms };
  const host = document.createElement("div");
  const root = createRoot(host);
  act(() =>
    root.render(
      <LangContext.Provider value={{ lang: "ru", t: translator("ru"), tn: pluralTranslator("ru") }}>
        <Home config={config} sub={SUB} links={{ canBuy: true }} here={null} onStart={() => undefined} onLang={() => undefined} />
      </LangContext.Provider>,
    ),
  );
  const text = host.textContent!;
  act(() => root.unmount());
  return text;
}

it("shows the other platforms at once when the guide has none of the main ones", () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const lone = tiles("androidTV", "linux");
  expect(lone).toContain("androidTV");
  expect(lone).toContain("linux");
  expect(lone).not.toContain("Другие платформы");
  const mixed = tiles("ios", "androidTV");
  expect(mixed).not.toContain("androidTV");
  expect(mixed).toContain("Другие платформы");
  vi.unstubAllGlobals();
});
