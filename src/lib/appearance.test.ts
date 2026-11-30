import { describe, expect, it, vi } from "vitest";

import { loadCabinetAppearance, mergeAppearance, shaderStops, withBranding } from "./appearance";

describe("mergeAppearance", () => {
  it("takes each field from the first layer that has it", () => {
    const explicit = { primaryColor: "#ff0000", brandName: null };
    const shop = { primaryColor: "#00ff00", brandName: "Shop", shaderEnabled: false };
    expect(mergeAppearance(explicit, shop)).toEqual({ primaryColor: "#ff0000", brandName: "Shop", shaderEnabled: false, logoUrls: [] });
  });

  it("keeps every layer's logo in order, so a dead one gives way to the next", () => {
    const look = mergeAppearance({ logoUrl: "https://own/logo.svg" }, { logoUrl: "https://cabinet/logo" });
    expect(look.logoUrl).toBe("https://own/logo.svg");
    const config = { locales: ["en"], brandingSettings: { title: "Panel", logoUrl: "https://panel/logo.svg" }, svgLibrary: {}, platforms: {} };
    expect(withBranding(config, look).brandingSettings.logoUrls).toEqual(["https://own/logo.svg", "https://cabinet/logo", "https://panel/logo.svg"]);
  });
});

describe("shaderStops", () => {
  it("is the cabinet's default background without any colors", () => {
    expect(shaderStops({})).toEqual(["#12101a", "#172028", "#142030", "#0f1023"]);
  });

  it("keeps explicit tones and derives the missing ones from the base", () => {
    const stops = shaderStops({ shaderBase: "#101820", shaderTones: ["#202020", null, null] });
    expect(stops[0]).toBe("#101820");
    expect(stops[1]).toBe("#202020");
    expect(stops).toHaveLength(4);
  });
});

describe("loadCabinetAppearance", () => {
  const answer = { brand_name: "Shop", primary_color: "#a78bfa", shader_base: null, shader_tones: null, shader_enabled: true, has_logo: false };

  it("remembers the cabinet's look and falls back to it while the cabinet is down", async () => {
    localStorage.clear();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(answer))));
    expect(await loadCabinetAppearance("https://cabinet.example/")).toMatchObject({ brandName: "Shop", primaryColor: "#a78bfa" });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    expect(await loadCabinetAppearance("https://cabinet.example")).toMatchObject({ brandName: "Shop", primaryColor: "#a78bfa" });
    vi.unstubAllGlobals();
  });

  it("is empty on a first visit with the cabinet down", async () => {
    localStorage.clear();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    expect(await loadCabinetAppearance("https://cabinet.example")).toEqual({});
    vi.unstubAllGlobals();
  });
});
