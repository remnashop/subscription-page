import { deriveTheme } from "./color";
import type { AppConfig } from "./panel";
import { resolveShaderStops } from "./shaderPalette";

/** The look, as remnashop.json sets it or the shop's cabinet appearance gives it; an empty field falls through. */
export interface Appearance {
  brandName?: string | null;
  logoUrl?: string | null;
  // every logo the layers name, best first: a later one shows when an earlier fails to load (its host is down)
  logoUrls?: string[];
  faviconUrl?: string | null;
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
  has_favicon: boolean;
}

// a first visit waits this long for the cabinet, then shows with what it has
const CABINET_TIMEOUT_MS = 2000;
const STORAGE_KEY = "subpage_cabinet_appearance";

const HEX = /^#[0-9a-f]{6}$/i;
const hex = (value: unknown) => (typeof value === "string" && HEX.test(value) ? value : undefined);
const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined);
// a full http(s) address: where the page sends the customer or reads the cabinet
export const absoluteUrl = (value: unknown): string | undefined =>
  typeof value === "string" && /^https?:\/\/[^/\s]+/i.test(value) ? url(value) : undefined;

// an image: a full address or one next to the page (/assets/logo.svg)
const url = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  try {
    const parsed = new URL(value, location.href);
    return ["https:", "http:"].includes(parsed.protocol) ? value : undefined;
  } catch {
    return undefined;
  }
};

/** Only the fields that hold what they should: a typo in remnashop.json falls through instead of breaking the page. */
export function sanitize(raw: unknown): Appearance {
  if (!raw || typeof raw !== "object") return {};
  const look = raw as Record<string, unknown>;
  const tones = Array.isArray(look.shaderTones) ? look.shaderTones.slice(0, 3).map((t) => hex(t) ?? null) : undefined;
  return {
    brandName: text(look.brandName),
    logoUrl: url(look.logoUrl),
    faviconUrl: url(look.faviconUrl),
    primaryColor: hex(look.primaryColor),
    shaderEnabled: typeof look.shaderEnabled === "boolean" ? look.shaderEnabled : undefined,
    shaderBase: hex(look.shaderBase),
    shaderTones: tones,
  };
}

/** The look the cabinet gave on an earlier visit, if any. */
export function rememberedCabinetAppearance(): Appearance | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

/**
 * The web cabinet's appearance, through the cabinet's own proxy (its /api/ is the shop's /api/v1/), so the page
 * names only the cabinet's public address, never the shop's. Null when it is down, slow or refuses CORS.
 */
export async function fetchCabinetAppearance(cabinetUrl: string): Promise<Appearance | null> {
  const base = `${cabinetUrl.replace(/\/+$/, "")}/api/appearance/cabinet`;
  try {
    const res = await fetch(base, { signal: AbortSignal.timeout(CABINET_TIMEOUT_MS) });
    if (!res.ok) return null;
    const shop: ShopAppearance = await res.json();
    // a fresh version per load, as the cabinet does: a replaced image shows at once
    const version = Date.now();
    const look = sanitize({
      brandName: shop.brand_name,
      logoUrl: shop.has_logo ? `${base}/logo?v=${version}` : undefined,
      faviconUrl: shop.has_favicon ? `${base}/favicon?v=${version}` : undefined,
      primaryColor: shop.primary_color,
      shaderEnabled: shop.shader_enabled,
      shaderBase: shop.shader_base,
      shaderTones: shop.shader_tones,
    });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(look));
    } catch {
      // private mode: no memory between visits
    }
    return look;
  } catch {
    return null;
  }
}

/** The shop's bot, from the cabinet's sign-in methods (public, through its proxy); null when unknown. */
export async function fetchCabinetBotUrl(cabinetUrl: string): Promise<string | null> {
  try {
    const res = await fetch(`${cabinetUrl}/api/auth/methods`, { signal: AbortSignal.timeout(CABINET_TIMEOUT_MS) });
    if (!res.ok) return null;
    const { bot_username: username } = await res.json();
    return typeof username === "string" && /^\w{5,32}$/.test(username) ? `https://t.me/${username}` : null;
  } catch {
    return null;
  }
}

/** Field by field, the first that has a value; every layer's logo kept in order for the fallbacks. */
export function mergeAppearance(...layers: Appearance[]): Appearance {
  const logoUrls = [...new Set(layers.map((layer) => layer.logoUrl).filter((u): u is string => !!u))];
  const out: Appearance = { logoUrls };
  for (const layer of [...layers].reverse()) {
    for (const [key, value] of Object.entries(layer) as [keyof Appearance, never][]) {
      if (value !== null && value !== undefined && key !== "logoUrls") out[key] = value;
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

const THEME_PROPERTIES = ["--color-primary", "--color-primary-foreground", "--color-primary-hover", "--color-accent"] as const;

/** The accent and what derives from it, the tab's title and icon, the browser bar's colour. */
export function applyAppearance(look: Appearance) {
  const root = document.documentElement.style;
  if (look.primaryColor) {
    const theme = deriveTheme(look.primaryColor);
    root.setProperty("--color-primary", theme.primary);
    root.setProperty("--color-primary-foreground", theme.primaryForeground);
    root.setProperty("--color-primary-hover", theme.primaryHover);
    root.setProperty("--color-accent", theme.accent);
  } else {
    for (const property of THEME_PROPERTIES) root.removeProperty(property);
  }
  if (look.brandName) document.title = look.brandName;
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (look.faviconUrl && icon) {
    // the shop's icon may not be an SVG
    icon.removeAttribute("type");
    icon.href = look.faviconUrl;
  }
  // the bar matches the shader's base, or the plain canvas without one
  const bar = look.shaderEnabled === false ? "#111111" : shaderStops(look)[0];
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bar);
}
