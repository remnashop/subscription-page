import { deriveTheme } from "./color";
import type { AppConfig } from "./panel";
import { resolveShaderStops } from "./shaderPalette";

/** The look, as remnashop.json sets it or the shop's cabinet appearance gives it; an empty field falls through. */
export interface Appearance {
  brandName?: string | null;
  logoUrl?: string | null;
  // every logo the layers name, best first: a later one shows when an earlier fails to load (its host is down)
  logoUrls?: string[];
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

// the page waits this long for the cabinet, then shows with what it has
const CABINET_TIMEOUT_MS = 2000;
const STORAGE_KEY = "subpage_cabinet_appearance";

function stored(): Appearance {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

/**
 * The web cabinet's appearance, through the cabinet's own proxy (its /api/ is the shop's /api/v1/), so the page
 * names only the cabinet's public address, never the shop's. A cabinet that is down, slow or refuses CORS leaves
 * the last look seen (kept in the browser), or nothing on a first visit.
 */
export async function loadCabinetAppearance(cabinetUrl: string): Promise<Appearance> {
  const base = `${cabinetUrl.replace(/\/+$/, "")}/api/appearance/cabinet`;
  try {
    const res = await fetch(base, { signal: AbortSignal.timeout(CABINET_TIMEOUT_MS) });
    if (!res.ok) return stored();
    const shop: ShopAppearance = await res.json();
    const look: Appearance = {
      brandName: shop.brand_name,
      // a fresh version per load, as the cabinet does: a replaced logo shows at once
      logoUrl: shop.has_logo ? `${base}/logo?v=${Date.now()}` : null,
      primaryColor: shop.primary_color,
      shaderEnabled: shop.shader_enabled,
      shaderBase: shop.shader_base,
      shaderTones: shop.shader_tones,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(look));
    } catch {
      // private mode: no memory between visits
    }
    return look;
  } catch {
    return stored();
  }
}

/** Field by field, the first that has a value; every layer's logo kept in order for the fallbacks. */
export function mergeAppearance(...layers: Appearance[]): Appearance {
  const logoUrls = [...new Set(layers.map((layer) => layer.logoUrl).filter((url): url is string => !!url))];
  const out: Appearance = { logoUrls };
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

/** The panel config's branding under the shop's name; its logo last among the logos to try. */
export function withBranding(config: AppConfig, look: Appearance): AppConfig {
  const panelLogo = config.brandingSettings.logoUrl;
  return {
    ...config,
    brandingSettings: {
      ...config.brandingSettings,
      title: look.brandName || config.brandingSettings.title,
      logoUrls: [...new Set([...(look.logoUrls ?? []), ...(panelLogo ? [panelLogo] : [])])],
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
