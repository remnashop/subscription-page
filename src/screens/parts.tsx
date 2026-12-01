import { Check, ChevronLeft, Copy, Headset, Languages, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { languageName, useLang } from "../lib/i18n";
import type { AppConfig } from "../lib/panel";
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
}: {
  config: AppConfig;
  onLang: () => void;
  title?: string;
  onBack?: () => void;
}) {
  const { t, lang } = useLang();
  const { brandingSettings: brand } = config;
  // loaded before it shows: a logo whose host is down (the cabinet's, remembered from a past visit) gives way to the
  // next, then to the mark, with no broken image or flicker on the way
  const logo = useFirstLoaded(brand.logoUrls ?? (brand.logoUrl ? [brand.logoUrl] : []));
  return (
    <header className="flex h-10 items-center gap-3">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label="←"
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/[0.06]"
        >
          <ChevronLeft className="size-5" />
        </button>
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
      {title && <span className="flex-1 truncate text-xl font-bold tracking-tight">{title}</span>}
      <div className="ml-auto flex items-center gap-2">
        {config.locales.length > 1 && (
          <button
            type="button"
            onClick={onLang}
            aria-label={t("language")}
            className="glass-control flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold"
          >
            <Languages className="size-4" />
            {languageName(lang)}
          </button>
        )}
        {brand.supportUrl && (
          <IconButton label={t("support")} href={brand.supportUrl}>
            <Headset className="size-[18px]" />
          </IconButton>
        )}
      </div>
    </header>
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
