import { CircleAlert, SearchX } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { applyTheme, loadCabinetAppearance, mergeAppearance, shaderStops, withBranding, type Appearance } from "./lib/appearance";
import { detectPlatform } from "./lib/guide";
import { initialLang, LangContext, saveLang, translator } from "./lib/i18n";
import type { AppConfig, Extras, PlatformKey, Subscription } from "./lib/panel";
import { Home } from "./screens/Home";
import { Wizard } from "./screens/Wizard";
import { HeroArt } from "./ui/kit";
import { ShaderBackground } from "./ui/ShaderBackground";

export interface Boot {
  sub: Subscription | null;
  config: Promise<AppConfig>;
  extras: Promise<Extras>;
}

function Centered({ icon, title, hint }: { icon: typeof SearchX; title: string; hint: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
      <HeroArt icon={icon} tone="warning" />
      <span className="text-xl font-bold">{title}</span>
      <span className="max-w-sm text-sm leading-relaxed text-muted-foreground">{hint}</span>
    </div>
  );
}

export function App({ boot }: { boot: Boot }) {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [extras, setExtras] = useState<Extras>({});
  const [look, setLook] = useState<Appearance | null>(null);
  const [failed, setFailed] = useState(false);
  const [lang, setLang] = useState("en");
  const [wizard, setWizard] = useState<{ platform: PlatformKey; here: boolean } | null>(null);
  const here = useMemo(() => detectPlatform(navigator.userAgent, navigator.maxTouchPoints), []);

  useEffect(() => {
    boot.config.then(
      (c) => {
        setConfig(c);
        setLang(initialLang(c.locales));
      },
      () => setFailed(true),
    );
    void boot.extras.then(async (e) => {
      setExtras(e);
      const cabinet = e.cabinetUrl ? await loadCabinetAppearance(e.cabinetUrl) : {};
      const merged = mergeAppearance(e.appearance ?? {}, cabinet);
      applyTheme(merged.primaryColor);
      setLook(merged);
    });
  }, [boot]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = ["fa", "ar", "he"].includes(lang) ? "rtl" : "ltr";
  }, [lang]);

  const ctx = useMemo(() => ({ lang, t: translator(lang) }), [lang]);
  const cycleLang = () => {
    if (!config) return;
    const next = config.locales[(config.locales.indexOf(lang) + 1) % config.locales.length];
    setLang(next);
    saveLang(next);
  };

  let body;
  if (!boot.sub) body = <Centered icon={SearchX} title={ctx.t("notFound")} hint={ctx.t("notFoundHint")} />;
  else if (failed) body = <Centered icon={CircleAlert} title={ctx.t("subscription")} hint={ctx.t("loadError")} />;
  else if (!config || !look) body = null;
  else if (wizard)
    body = <Wizard key={`${wizard.platform}-${wizard.here}`} config={withBranding(config, look)} sub={boot.sub} {...wizard} onExit={() => setWizard(null)} onLang={cycleLang} />;
  else
    body = (
      <Home config={withBranding(config, look)} sub={boot.sub} extras={extras} here={here} onStart={(platform, h) => setWizard({ platform, here: h })} onLang={cycleLang} />
    );

  return (
    <LangContext.Provider value={ctx}>
      {look && look.shaderEnabled !== false && <ShaderBackground stops={shaderStops(look)} />}
      <div className="relative min-h-dvh">
        <main
          className={`mx-auto flex min-h-dvh w-full flex-col px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))] ${
            wizard ? "max-w-md" : "max-w-md lg:max-w-5xl lg:pt-8"
          }`}
        >
          {body}
        </main>
      </div>
    </LangContext.Provider>
  );
}
