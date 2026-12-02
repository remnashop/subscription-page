import { Ban, Clock, Gauge, Headset, RefreshCw, Send, UserRound, type LucideIcon } from "lucide-react";

import type { Links } from "../lib/contacts";
import { inactiveHint } from "../lib/card";
import { useLang } from "../lib/i18n";
import type { Subscription } from "../lib/panel";
import { PulseButton } from "../ui/kit";

type Kind = "expired" | "limited" | "disabled";
const DISC: Record<Kind, string> = { expired: "bg-warning/15 text-warning", limited: "bg-warning/15 text-warning", disabled: "bg-primary/15 text-primary" };
const ICON: Record<Kind, LucideIcon> = { expired: Clock, limited: Gauge, disabled: Ban };
const CHIP =
  "flex h-8 items-center gap-1.5 rounded-full border border-primary/35 bg-primary/15 px-3 text-sm font-medium text-primary transition-colors hover:bg-primary/20";

interface Step {
  text: string;
  links?: { href: string; icon: LucideIcon; label: string }[];
}

/** The desktop's right block for a subscription that doesn't work: the reason, then how to get access back, step by step. */
export function DesktopInactive({ sub, links }: { sub: Subscription; links: Links }) {
  const { t } = useLang();
  const kind: Kind = sub.userStatus === "LIMITED" ? "limited" : sub.userStatus === "DISABLED" ? "disabled" : "expired";
  const Icon = ICON[kind];
  const renew = kind !== "disabled" ? links.renewUrl : undefined;
  const places = [
    links.cabinetUrl && { href: links.cabinetUrl, icon: UserRound, label: t("cabinet") },
    links.botUrl && { href: links.botUrl, icon: Send, label: t("bot") },
  ].filter((place): place is NonNullable<Step["links"]>[number] => !!place);
  const support = links.supportUrl ? [{ href: links.supportUrl, icon: Headset, label: t("support") }] : undefined;

  // where to go first: the cabinet or the bot to renew in; support when there is nothing to renew (disabled, a shop
  // that sells nothing now, or nowhere to renew)
  const steps: Step[] =
    kind === "disabled" || !links.canBuy || (!renew && !places.length)
      ? [
          { text: t("stepSupport"), links: support },
          { text: t("stepRestored") },
        ]
      : [
          ...(places.length
            ? [{ text: t(places.length > 1 ? "stepOpenBoth" : places[0].icon === Send ? "stepOpenBot" : "stepOpenCabinet"), links: places }]
            : []),
          // "there" is the cabinet or the bot of step one; without them, the button under the steps
          { text: t(!places.length ? "stepRenewBelow" : kind === "limited" ? "stepRenewLimited" : "stepRenew") },
          { text: t("stepWorks") },
        ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${DISC[kind]}`}>
          <Icon className="size-6" strokeWidth={1.75} />
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="m-0 text-xl font-bold tracking-tight">{t(`${kind}Title`)}</h2>
          <p className="m-0 text-sm text-muted-foreground">{t(inactiveHint(kind, links.canBuy))}</p>
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-2xl bg-black/[0.22] p-5">
        <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{t("howBack")}</span>
        {steps.map((step, i) => (
          <div key={i} className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-xs font-bold">{i + 1}</span>
            <div className="flex min-w-0 flex-col gap-2 pt-1">
              <span className="text-sm">{step.text}</span>
              {step.links && (
                <div className="flex flex-wrap gap-2">
                  {step.links.map(({ href, icon: LinkIcon, label }) => (
                    <a key={label} href={href} target="_blank" rel="noreferrer" className={CHIP}>
                      <LinkIcon className="size-4" />
                      {label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      {renew && (
        <PulseButton href={renew}>
          <RefreshCw className="size-5" />
          {t("renew")}
        </PulseButton>
      )}
    </div>
  );
}
