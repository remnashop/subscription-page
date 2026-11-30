import { describe, expect, it } from "vitest";

import { mergeAppearance, shaderStops } from "./appearance";

describe("mergeAppearance", () => {
  it("takes each field from the first layer that has it", () => {
    const explicit = { primaryColor: "#ff0000", brandName: null };
    const shop = { primaryColor: "#00ff00", brandName: "Shop", shaderEnabled: false };
    expect(mergeAppearance(explicit, shop)).toEqual({ primaryColor: "#ff0000", brandName: "Shop", shaderEnabled: false });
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
