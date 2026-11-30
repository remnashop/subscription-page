import { describe, expect, it, vi } from "vitest";

import { fetchCabinetAppearance, fetchCabinetBotUrl, mergeAppearance, rememberedCabinetAppearance, sanitize, shaderStops, withBranding } from "./appearance";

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

describe("fetchCabinetAppearance and rememberedCabinetAppearance", () => {
  const answer = { brand_name: "Shop", primary_color: "#a78bfa", shader_base: null, shader_tones: null, shader_enabled: true, has_logo: true, has_favicon: false };

  it("reads the cabinet's look through its proxy and remembers it", async () => {
    localStorage.clear();
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(answer)));
    vi.stubGlobal("fetch", fetchMock);
    const look = await fetchCabinetAppearance("https://cabinet.example");
    expect(fetchMock.mock.calls[0][0]).toBe("https://cabinet.example/api/appearance/cabinet");
    expect(look).toMatchObject({ brandName: "Shop", primaryColor: "#a78bfa" });
    expect(look?.logoUrl).toMatch(/^https:\/\/cabinet\.example\/api\/appearance\/cabinet\/logo\?v=/);
    expect(rememberedCabinetAppearance()).toMatchObject({ brandName: "Shop", primaryColor: "#a78bfa" });
    vi.unstubAllGlobals();
  });

  it("is null while the cabinet is down, and nothing is remembered on a first visit", async () => {
    localStorage.clear();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    expect(await fetchCabinetAppearance("https://cabinet.example")).toBeNull();
    expect(rememberedCabinetAppearance()).toBeNull();
    vi.unstubAllGlobals();
  });
});

describe("sanitize", () => {
  it("drops fields that don't hold what they should", () => {
    expect(
      sanitize({ brandName: "  ", primaryColor: "red", shaderBase: "#12", shaderTones: ["#101010", "nope"], logoUrl: "javascript:alert(1)", shaderEnabled: "yes" }),
    ).toEqual({ shaderTones: ["#101010", null] });
  });

  it("keeps valid ones", () => {
    expect(sanitize({ brandName: "My VPN", primaryColor: "#A78BFA", logoUrl: "https://x.example/l.svg", shaderEnabled: false })).toMatchObject({
      brandName: "My VPN",
      primaryColor: "#A78BFA",
      logoUrl: "https://x.example/l.svg",
      shaderEnabled: false,
    });
  });
});

describe("fetchCabinetBotUrl", () => {
  it("links the shop's bot from the cabinet's sign-in methods", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ bot_username: "remnashop_bot" })));
    vi.stubGlobal("fetch", fetchMock);
    expect(await fetchCabinetBotUrl("https://cabinet.example")).toBe("https://t.me/remnashop_bot");
    expect(fetchMock.mock.calls[0][0]).toBe("https://cabinet.example/api/auth/methods");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ bot_username: null }))));
    expect(await fetchCabinetBotUrl("https://cabinet.example")).toBeNull();
    vi.unstubAllGlobals();
  });
});
