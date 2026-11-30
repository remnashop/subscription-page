import { ArrowLeft, Check, Copy, Headphones, Languages, ShieldCheck } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { formatBytes } from "../lib/guide";
import { useLang } from "../lib/i18n";
import type { AppConfig, Subscription, UserStatus } from "../lib/panel";
import { IconButton, useCopy } from "../ui/kit";

/** The first of these images that loads; undefined while trying, null when none does. */
function useFirstLoaded(urls: string[]): string | null | undefined {
  const key = urls.join("\n");
  const [result, setResult] = useState<{ key: string; url: string | null }>();
  useEffect(() => {
    let cancelled = false;
    const tryFrom = (i: number) => {
      if (cancelled) return;
      if (i >= urls.length) return setResult({ key, url: null });
      const img = new Image();
      img.onload = () => !cancelled && setResult({ key, url: urls[i] });
      img.onerror = () => tryFrom(i + 1);
      img.src = urls[i];
    };
    tryFrom(0);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return result?.key === key ? result.url : undefined;
}

/** A config icon (svgLibrary) painted in the text colour: drawn as a mask, so its markup never runs. */
export function PanelIcon({ svg, className = "size-5" }: { svg?: string; className?: string }) {
  if (!svg) return null;
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  return <span aria-hidden className={`inline-block shrink-0 bg-current ${className}`} style={{ mask: `${url} center / contain no-repeat`, WebkitMask: `${url} center / contain no-repeat` }} />;
}

export function Header({
  config,
  onLang,
  title,
  onBack,
  aside,
}: {
  config: AppConfig;
  onLang: () => void;
  title?: string;
  onBack?: () => void;
  aside?: ReactNode;
}) {
  const { t, lang } = useLang();
  const { brandingSettings: brand } = config;
  // loaded before it shows: a logo whose host is down (the cabinet's, remembered from a past visit) gives way to the
  // next, then to the mark, with no broken image or flicker on the way
  const logo = useFirstLoaded(brand.logoUrls ?? (brand.logoUrl ? [brand.logoUrl] : []));
  return (
    <header className="flex h-12 items-center gap-3">
      {onBack ? (
        <IconButton label="←" onClick={onBack}>
          <ArrowLeft className="size-5" />
        </IconButton>
      ) : (
        <div className="flex min-w-0 items-center gap-2.5">
          {logo === undefined ? (
            <span className="size-9 rounded-xl bg-white/[0.04]" />
          ) : logo ? (
            <img src={logo} alt="" className="size-9 rounded-xl object-contain" />
          ) : (
            <span className="glass-control flex size-9 items-center justify-center rounded-xl text-primary">
              <ShieldCheck className="size-5" />
            </span>
          )}
          {brand.title && <span className="truncate text-lg font-bold">{brand.title}</span>}
        </div>
      )}
      {title && <span className="flex-1 truncate text-lg font-bold">{title}</span>}
      <div className="ml-auto flex items-center gap-2">
        {aside}
        {config.locales.length > 1 && (
          <button
            type="button"
            onClick={onLang}
            aria-label={t("language")}
            className="glass-control flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold uppercase"
          >
            <Languages className="size-4" />
            {lang}
          </button>
        )}
        {brand.supportUrl && (
          <IconButton label={t("support")} href={brand.supportUrl}>
            <Headphones className="size-[18px]" />
          </IconButton>
        )}
      </div>
    </header>
  );
}

const STATUS: Record<UserStatus, { key: "active" | "expired" | "limited" | "disabled"; tone: string; dot: string }> = {
  ACTIVE: { key: "active", tone: "bg-success/15 text-[#5ee08f]", dot: "bg-success" },
  EXPIRED: { key: "expired", tone: "bg-warning/15 text-[#ffc266]", dot: "bg-warning" },
  LIMITED: { key: "limited", tone: "bg-warning/15 text-[#ffc266]", dot: "bg-warning" },
  DISABLED: { key: "disabled", tone: "bg-error/15 text-[#ff7a80]", dot: "bg-error" },
};

// a year's worth fills the bar: days left read at a glance without knowing the plan's length
const BAR_DAYS = 365;

export function SubscriptionCard({ sub, className = "" }: { sub: Subscription; className?: string }) {
  const { t, lang } = useLang();
  const status = STATUS[sub.userStatus] ?? STATUS.DISABLED;
  const date = new Date(sub.expiresAt).toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });
  const limited = Number(sub.trafficLimitBytes) > 0;
  const active = sub.userStatus === "ACTIVE";
  return (
    <section className={`glass-panel flex flex-col gap-[18px] rounded-card p-[22px] ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-base font-semibold">
          <ShieldCheck className={`size-[18px] ${active ? "text-primary" : "text-muted-foreground"}`} />
          {t("subscription")}
        </div>
        <span className="truncate font-mono text-xs tracking-[0.12em] text-muted-foreground">{sub.username}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold ${status.tone}`}>
          <span className={`size-[7px] rounded-full ${status.dot}`} />
          {t(status.key)}
        </span>
        <span className="text-sm text-muted-foreground">{t(active ? "until" : "endedOn", { date })}</span>
      </div>
      {active && (
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-[15px] font-bold">{t("daysLeft", { n: sub.daysLeft })}</span>
            <span className="text-[13px] text-muted-foreground">{t("left")}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-black/[0.28]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-primary-hover"
              style={{ width: `${Math.max(4, Math.min(100, (sub.daysLeft / BAR_DAYS) * 100))}%` }}
            />
          </div>
        </div>
      )}
      <div className="flex flex-col gap-1 rounded-[18px] bg-black/[0.22] px-3.5 py-3">
        <span className="text-xs text-muted-foreground">{t("traffic")}</span>
        <span className="text-[15px] font-semibold">
          {formatBytes(sub.trafficUsedBytes, lang)} {t("of")} {limited ? formatBytes(sub.trafficLimitBytes, lang) : t("unlimited")}
        </span>
      </div>
    </section>
  );
}

export function LinkField({ url, className = "" }: { url: string; className?: string }) {
  const { t } = useLang();
  const [copied, copy] = useCopy(url);
  return (
    <div className={`flex items-center gap-2.5 rounded-[18px] bg-black/[0.28] py-2 pr-2 pl-4 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)] ${className}`}>
      <span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">{url}</span>
      <button
        type="button"
        onClick={copy}
        aria-label={t("copyLink")}
        className="glass-control flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold"
      >
        {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
        {copied ? t("copied") : t("copyLink")}
      </button>
    </div>
  );
}
