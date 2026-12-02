import { ArrowRight, Check, CircleCheck, CircleFadingPlus, CloudUpload, Copy, ListChecks, Plus } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";

import { addButton, chooseApp, deepLink, installLinks, splitBlocks } from "../lib/guide";
import { useLang } from "../lib/i18n";
import { pick, type AppConfig, type PanelBlock, type PanelButton, type PlatformKey, type Subscription } from "../lib/panel";
import { Chip, GlassButton, HeroArt, PulseButton, useCopy } from "../ui/kit";
import { Header, PanelIcon } from "./parts";

type Stage = "app" | "add" | "done" | "steps";

const appKey = (platform: PlatformKey) => `subpage_app_${platform}`;
const remembered = (platform: PlatformKey) => {
  try {
    return localStorage.getItem(appKey(platform));
  } catch {
    return null;
  }
};

function Screen({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-1 flex-col gap-6 motion-safe:animate-step short:gap-4">{children}</div>;
}

// every step's buttons take at least the tallest step's room (three buttons and the guide link), so the art
// stands at the same height on each
function Bottom({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-[244px] flex-col justify-end gap-2 tiny:min-h-0">{children}</div>;
}

export function Title({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-3 pt-5 text-center short:pt-1">
      <h1 className="m-0 text-xl font-bold tracking-tight">{title}</h1>
      {/* two lines' room: a one-line hint doesn't move the art */}
      <p className="m-0 mx-auto min-h-10 max-w-64 text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}

/** A store link: opened on this device, copied to pass on to another one. */
function StoreButton({ button, primary, named, here }: { button: PanelButton; primary: boolean; named: boolean; here: boolean }) {
  const { t, lang } = useLang();
  const [copied, copy] = useCopy(button.link);
  const label = !here && copied ? t("copied") : named ? pick(button.text, lang) : t(here ? "installApp" : "appLink");
  const icon = here ? <CloudUpload className="size-5" /> : copied ? <Check className="size-5" /> : <Copy className="size-5" />;
  const props = here ? { href: button.link } : { onClick: copy };
  const content = (
    <>
      {icon}
      {label}
    </>
  );
  return primary ? <PulseButton {...props}>{content}</PulseButton> : <GlassButton {...props}>{content}</GlassButton>;
}

// size: its own on desktop; on a phone's step it shrinks with the screen's height
function Qr({ value, size = "size-52 short:size-40 tiny:size-32" }: { value: string; size?: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    void QRCode.toDataURL(value, { margin: 1, width: 400 }).then(setSrc);
  }, [value]);
  // as the cabinet's: white, its corners clear of the code
  return src ? (
    <div className={`${size} shrink-0 rounded-xl bg-white p-2`}>
      <img src={src} alt="" className="size-full" />
    </div>
  ) : (
    <div className={`${size} shrink-0 rounded-xl bg-white/5`} />
  );
}

function StepCard({ block, sub, svg }: { block: PanelBlock; sub: Subscription; svg: Record<string, string> }) {
  const { lang } = useLang();
  return (
    <div className="glass-panel flex gap-3.5 rounded-3xl p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
        <PanelIcon svg={block.svgIconKey ? svg[block.svgIconKey] : undefined} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-base font-semibold">{pick(block.title, lang)}</span>
        <span className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">{pick(block.description, lang)}</span>
        {block.buttons.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-2">
            {block.buttons.map((b, i) => (
              <StepButton key={i} button={b} sub={sub} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StepButton({ button, sub }: { button: PanelButton; sub: Subscription }) {
  const { t, lang } = useLang();
  const [copied, copy] = useCopy(sub.subscriptionUrl);
  const className =
    "flex h-9 items-center gap-1.5 rounded-full border border-primary/35 bg-primary/15 px-3.5 text-sm font-medium text-primary hover:bg-primary/20";
  if (button.type === "copyButton") {
    return (
      <button type="button" onClick={copy} className={className}>
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        {copied ? t("copied") : pick(button.text, lang)}
      </button>
    );
  }
  const href = button.type === "subscriptionLink" ? deepLink(button.link, sub.subscriptionUrl) : button.link;
  return (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={className}>
      {pick(button.text, lang)}
    </a>
  );
}

export function Wizard({
  config,
  sub,
  platform,
  here,
  onExit,
  onLang,
}: {
  config: AppConfig;
  sub: Subscription;
  platform: PlatformKey;
  here: boolean;
  onExit: () => void;
  onLang: () => void;
}) {
  const { t, lang } = useLang();
  const [stage, setStage] = useState<Stage>("app");
  const [appName, setAppName] = useState(() => remembered(platform));
  const apps = config.platforms[platform]?.apps ?? [];
  const app = chooseApp(apps, appName);
  const [linkCopied, copyLink] = useCopy(sub.subscriptionUrl);

  const back = () => (stage === "app" ? onExit() : setStage(stage === "done" ? "add" : "app"));
  const header = <Header config={config} onLang={onLang} onBack={back} title={t("connecting")} />;
  // under each step's buttons: the app's whole guide on one screen
  const allSteps = (
    <button
      type="button"
      onClick={() => setStage("steps")}
      className="mx-auto flex items-center gap-1.5 py-1 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
    >
      <ListChecks className="size-4" />
      {t("allSteps")}
    </button>
  );

  if (!app) {
    return (
      <Screen>
        {header}
        <Title title={pick(config.platforms[platform]?.displayName, lang) || platform} hint={t("noApps")} />
      </Screen>
    );
  }

  const blocks = splitBlocks(app.blocks);
  const downloads = installLinks(app.blocks);
  const add = addButton(blocks.add);

  if (stage === "steps") {
    return (
      <Screen>
        {header}
        <Title title={app.name} hint={t("allSteps")} />
        <div className="flex flex-col gap-3">
          {app.blocks.map((block, i) => (
            <StepCard key={i} block={block} sub={sub} svg={config.svgLibrary} />
          ))}
        </div>
      </Screen>
    );
  }

  if (stage === "app") {
    return (
      <Screen>
        {header}
        <Title title={t("appTitle")} hint={t(here ? "appHint" : "appHintOther", { app: app.name })} />
        <HeroArt icon={CloudUpload} />
        <Bottom>
          {apps.length > 1 && (
            <div className="mb-4 flex flex-wrap justify-center gap-2">
              {apps.map((candidate) => (
                <Chip
                  key={candidate.name}
                  active={candidate.name === app.name}
                  onClick={() => {
                    setAppName(candidate.name);
                    try {
                      localStorage.setItem(appKey(platform), candidate.name);
                    } catch {
                      // private mode: the choice lasts this visit
                    }
                  }}
                >
                  {candidate.name}
                  {candidate.featured && <span className="size-1.5 rounded-full bg-primary" />}
                </Chip>
              ))}
            </div>
          )}
          {downloads.map((button, i) => (
            <StoreButton key={`${app.name}-${i}`} button={button} primary={i === 0} named={downloads.length > 1} here={here} />
          ))}
          <GlassButton onClick={() => setStage("add")}>
            {t("next")}
            <ArrowRight className="size-5" />
          </GlassButton>
          {allSteps}
        </Bottom>
      </Screen>
    );
  }

  if (stage === "add") {
    return (
      <Screen>
        {header}
        <Title title={t("addTitle")} hint={t(here && add ? "addHint" : "addHintOther", { app: app.name })} />
        {here ? (
          <HeroArt icon={CircleFadingPlus} />
        ) : (
          <div className="flex flex-1 items-center justify-center py-4">
            <Qr value={sub.subscriptionUrl} />
          </div>
        )}
        <Bottom>
          {here && add ? (
            <PulseButton href={deepLink(add.link, sub.subscriptionUrl)}>
              <Plus className="size-5" />
              {t("addTo", { app: app.name })}
            </PulseButton>
          ) : (
            <PulseButton onClick={copyLink}>
              {linkCopied ? <Check className="size-5" /> : <Copy className="size-5" />}
              {linkCopied ? t("copied") : t("copyLink")}
            </PulseButton>
          )}
          {here && add && (
            <GlassButton onClick={copyLink}>
              {linkCopied ? <Check className="size-5" /> : <Copy className="size-5" />}
              {linkCopied ? t("copied") : t("copyLink")}
            </GlassButton>
          )}
          <GlassButton onClick={() => setStage("done")}>
            {t("next")}
            <ArrowRight className="size-5" />
          </GlassButton>
          {allSteps}
        </Bottom>
      </Screen>
    );
  }

  return (
    <Screen>
      {header}
      <Title title={t("doneTitle")} hint={blocks.done[0] ? pick(blocks.done[0].description, lang) : t("doneHint", { app: app.name })} />
      <HeroArt icon={CircleCheck} tone="success" />
      <Bottom>
        <PulseButton onClick={onExit}>
          <Check className="size-5" />
          {t("finish")}
        </PulseButton>
        {allSteps}
      </Bottom>
    </Screen>
  );
}

export { Qr };
