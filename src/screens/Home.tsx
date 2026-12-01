import { Ban, Clock, Gauge, Headset, MonitorSmartphone, RefreshCw, Send, UserRound } from "lucide-react";
import { useState } from "react";

import type { Links } from "../lib/contacts";
import { useLang } from "../lib/i18n";
import { PLATFORM_KEYS, pick, type AppConfig, type PlatformKey, type Subscription } from "../lib/panel";
import { GlassButton, HeroArt, PulseButton } from "../ui/kit";
import { Header, LinkField, PanelIcon } from "./parts";
import { SubscriptionCard } from "./SubscriptionCard";
import { Qr, Title } from "./Wizard";

export type Start = (platform: PlatformKey, here: boolean) => void;

const available = (config: AppConfig) => PLATFORM_KEYS.filter((key) => (config.platforms[key]?.apps.length ?? 0) > 0);

// the cabinet's order; the four everyone has show first, the rest on demand
const TILE_ORDER: PlatformKey[] = ["ios", "android", "macos", "windows", "androidTV", "appleTV", "linux"];
const MAIN_PLATFORMS: PlatformKey[] = ["ios", "android", "macos", "windows"];

/** The cabinet's device picker: a card per platform, its icon in a disc, its name and what it runs on. */
function DeviceTiles({ config, onPick }: { config: AppConfig; onPick: (key: PlatformKey) => void }) {
  const { t, lang } = useLang();
  const [showAll, setShowAll] = useState(false);
  const platforms = TILE_ORDER.filter((key) => available(config).includes(key));
  const shown = platforms.filter((key) => showAll || MAIN_PLATFORMS.includes(key));
  return (
    <div className="flex w-full flex-1 flex-col justify-center gap-5">
      <div className="grid grid-cols-2 gap-5">
        {shown.map((key) => {
          const platform = config.platforms[key]!;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onPick(key)}
              // an odd one out takes the whole last row
              className="glass-panel flex flex-col gap-4 rounded-card p-5 text-left transition-colors last:odd:col-span-2 hover:bg-white/[0.06]"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-accent text-primary">
                <PanelIcon svg={platform.svgIconKey ? config.svgLibrary[platform.svgIconKey] : undefined} className="size-6" />
              </span>
              <span className="flex flex-col leading-snug">
                <span className="text-base font-bold">{pick(platform.displayName, lang)}</span>
                <span className="text-xs text-muted-foreground">{t(`hint_${key}`)}</span>
              </span>
            </button>
          );
        })}
      </div>
      {shown.length < platforms.length && <GlassButton onClick={() => setShowAll(true)}>{t("morePlatforms")}</GlassButton>}
    </div>
  );
}

function PlatformTiles({ config, onPick }: { config: AppConfig; onPick: (key: PlatformKey) => void }) {
  const { lang } = useLang();
  return (
    <div className="flex flex-wrap gap-2">
      {available(config).map((key) => {
        const platform = config.platforms[key]!;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onPick(key)}
            className={`flex h-11 items-center gap-2.5 rounded-2xl bg-black/[0.22] px-3.5 text-sm font-semibold shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)] transition-colors hover:bg-white/[0.06]`}
          >
            <PanelIcon svg={platform.svgIconKey ? config.svgLibrary[platform.svgIconKey] : undefined} className="size-5 text-primary" />
            <span className="truncate">{pick(platform.displayName, lang)}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Where else the customer can go: the cabinet and the bot, those the shop has. Support sits in the header. */
function ShopLinks({ links }: { links: Links }) {
  const { t } = useLang();
  const items = [
    { href: links.cabinetUrl, icon: UserRound, label: t("cabinet") },
    { href: links.botUrl, icon: Send, label: t("bot") },
  ].filter((item): item is typeof item & { href: string } => !!item.href);
  if (!items.length) return null;
  return (
    <div className="flex gap-2">
      {items.map(({ href, icon: Icon, label }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-full border border-glass-border bg-white/[0.03] px-3 text-sm font-semibold text-foreground/90 transition-colors hover:bg-white/[0.06]"
        >
          <Icon className="size-4 shrink-0 text-primary" />
          <span className="truncate">{label}</span>
        </a>
      ))}
    </div>
  );
}

/** What a subscription that doesn't work says, and how to fix it. */
function Inactive({ sub, links }: { sub: Subscription; links: Links }) {
  const { t } = useLang();
  const kind = sub.userStatus === "LIMITED" ? "limited" : sub.userStatus === "DISABLED" ? "disabled" : "expired";
  const icon = { expired: Clock, limited: Gauge, disabled: Ban }[kind];
  const renew = kind !== "disabled" ? links.renewUrl : undefined;
  return (
    <>
      <HeroArt icon={icon} tone={kind === "disabled" ? "primary" : "warning"} />
      <div className="flex flex-col items-center gap-2 px-3 text-center">
        <span className="text-xl font-bold tracking-tight">{t(`${kind}Title`)}</span>
        <span className="mx-auto max-w-64 text-sm text-muted-foreground">{t(`${kind}Hint`)}</span>
      </div>
      <div className="flex flex-col gap-2">
        {renew && (
          <PulseButton href={renew}>
            <RefreshCw className="size-5" />
            {t("renew")}
          </PulseButton>
        )}
        <ShopLinks links={links} />
        {/* nothing else to do: support, big, besides the header's button */}
        {!renew && !links.cabinetUrl && !links.botUrl && links.supportUrl && (
          <GlassButton href={links.supportUrl}>
            <Headset className="size-5" />
            {t("support")}
          </GlassButton>
        )}
      </div>
    </>
  );
}

export function Home({
  config,
  sub,
  links,
  here,
  onStart,
  onLang,
}: {
  config: AppConfig;
  sub: Subscription;
  links: Links;
  here: PlatformKey | null;
  onStart: Start;
  onLang: () => void;
}) {
  const { t, lang } = useLang();
  const [picking, setPicking] = useState(false);
  const active = sub.userStatus === "ACTIVE";
  const hereName = here && config.platforms[here]?.apps.length ? pick(config.platforms[here]!.displayName, lang) : null;

  return (
    <>
      {/* phone */}
      <div className="flex flex-1 flex-col gap-5 lg:hidden">
        <Header config={config} onLang={onLang} onBack={picking ? () => setPicking(false) : undefined} title={picking ? t("connecting") : undefined} />
        {picking ? (
          <div className="flex flex-1 flex-col gap-6 pb-4 motion-safe:animate-step">
            <Title title={t("otherTitle")} hint={t("otherHint")} />
            <DeviceTiles config={config} onPick={(key) => onStart(key, false)} />
            <LinkField url={sub.subscriptionUrl} />
          </div>
        ) : (
          <>
            <SubscriptionCard sub={sub} logoUrl={config.brandingSettings.logoUrls?.[0]} />
            {active ? (
              <>
                <ShopLinks links={links} />
                <div className="flex-1" />
                {hereName && (
                  <div className="flex flex-col items-center gap-2 px-3 text-center">
                    <span className="text-xl font-bold tracking-tight">{t("setupOn", { device: hereName })}</span>
                    <span className="mx-auto max-w-64 text-sm text-muted-foreground">{t("setupHint")}</span>
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  {hereName && (
                    <PulseButton onClick={() => onStart(here!, true)}>
                      <PanelIcon svg={config.svgLibrary[config.platforms[here!]!.svgIconKey ?? ""]} />
                      {t("startHere")}
                    </PulseButton>
                  )}
                  <GlassButton onClick={() => setPicking(true)}>
                    <MonitorSmartphone className="size-5" />
                    {t("otherDevice")}
                  </GlassButton>
                </div>
              </>
            ) : (
              <Inactive sub={sub} links={links} />
            )}
          </>
        )}
      </div>

      {/* computer: the subscription beside a QR code that opens this page on a phone */}
      <div className="hidden flex-col gap-7 lg:flex">
        <Header config={config} onLang={onLang} />
        <div className="flex items-start gap-5">
          <div className="flex flex-1 flex-col gap-5">
            <SubscriptionCard sub={sub} logoUrl={config.brandingSettings.logoUrls?.[0]} />
            <div className="glass-panel flex flex-col gap-2 rounded-card p-[22px]">
              <span className="text-xs text-muted-foreground">{t("subscriptionLink")}</span>
              <LinkField url={sub.subscriptionUrl} />
            </div>
            {active && <ShopLinks links={links} />}
          </div>
          <section className="glass-panel flex flex-[1.2] flex-col gap-5 rounded-card p-7">
            {active ? (
              <>
                <div className="flex items-center gap-6">
                  <Qr value={window.location.href} />
                  <div className="flex flex-1 flex-col gap-2">
                    <h2 className="m-0 text-xl font-bold">{t("scanTitle")}</h2>
                    <p className="m-0 text-sm leading-relaxed text-muted-foreground">{t("scanHint")}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <span className="text-xs text-muted-foreground">{t("orPick")}</span>
                  <PlatformTiles config={config} onPick={(key) => onStart(key, key === here)} />
                </div>
                {hereName && (
                  <PulseButton onClick={() => onStart(here!, true)}>
                    <PanelIcon svg={config.svgLibrary[config.platforms[here!]!.svgIconKey ?? ""]} />
                    {t("setupOn", { device: hereName })}
                  </PulseButton>
                )}
              </>
            ) : (
              <Inactive sub={sub} links={links} />
            )}
          </section>
        </div>
      </div>
    </>
  );
}
