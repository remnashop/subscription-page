import { deriveTheme } from "./color";
import type { AppConfig } from "./panel";
import { resolveShaderStops } from "./shaderPalette";

/** The look, as remnashop.json sets it or the shop's cabinet appearance gives it; an empty field falls through. */
export interface Appearance {
  brandName?: string | null;
  logoUrl?: string | null;
  primaryColor?: string | null;
  shaderEnabled?: boolean;
  shaderBase?: string | null;
  shaderTones?: (string | null)[] | null;
}

interface ShopAppearance {
  brand_name: string | null;
  primary_color: string | null;
  shader_base: string | null;
  shader_tones: (string | null)[] | null;
  shader_enabled: boolean;
  has_logo: boolean;
}

/** The web cabinet's appearance from the shop's public API; nothing when the shop can't be reached (or refuses CORS). */
export async function loadShopAppearance(shopUrl: string): Promise<Appearance> {
  const base = `${shopUrl.replace(/\/+$/, "")}/api/v1/appearance/cabinet`;
  try {
    const res = await fetch(base);
    if (!res.ok) return {};
    const shop: ShopAppearance = await res.json();
    return {
      brandName: shop.brand_name,
      // a fresh version per load, as the cabinet does: a replaced logo shows at once
      logoUrl: shop.has_logo ? `${base}/logo?v=${Date.now()}` : null,
      primaryColor: shop.primary_color,
      shaderEnabled: shop.shader_enabled,
      shaderBase: shop.shader_base,
      shaderTones: shop.shader_tones,
    };
  } catch {
    return {};
  }
}

/** Field by field, the first that has a value. */
export function mergeAppearance(...layers: Appearance[]): Appearance {
  const out: Appearance = {};
  for (const layer of layers.reverse()) {
    for (const [key, value] of Object.entries(layer) as [keyof Appearance, never][]) {
      if (value !== null && value !== undefined) out[key] = value;
    }
  }
  return out;
}

export function shaderStops(look: Appearance): string[] {
  return resolveShaderStops(look.primaryColor ?? null, { base: look.shaderBase ?? null, tones: look.shaderTones ?? null });
}

/** The panel config's branding under the shop's name and logo. */
export function withBranding(config: AppConfig, look: Appearance): AppConfig {
  return {
    ...config,
    brandingSettings: {
      ...config.brandingSettings,
      title: look.brandName || config.brandingSettings.title,
      logoUrl: look.logoUrl || config.brandingSettings.logoUrl,
    },
  };
}

/** The accent and the tokens derived from it, over styles.css's defaults. */
export function applyTheme(primaryColor: string | null | undefined) {
  if (!primaryColor) return;
  const theme = deriveTheme(primaryColor);
  const root = document.documentElement.style;
  root.setProperty("--color-primary", theme.primary);
  root.setProperty("--color-primary-foreground", theme.primaryForeground);
  root.setProperty("--color-primary-hover", theme.primaryHover);
  root.setProperty("--color-accent", theme.accent);
}
