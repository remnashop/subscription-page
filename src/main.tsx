import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App, type Boot } from "./App";
import { loadAppConfig, loadExtras, readSubscription } from "./lib/panel";
import { routeLinksThroughTelegram } from "./lib/telegram";
import "./styles.css";

async function boot(): Promise<Boot> {
  const encoded = document.getElementById("sbpg")?.dataset.panel ?? "";
  // unfilled template: `npm run dev` without the subscription page in front
  if (import.meta.env.DEV && encoded.startsWith("<%")) return (await import("./dev/mock")).devBoot();
  let sub = null;
  try {
    sub = readSubscription(encoded);
  } catch {
    // a broken payload reads as "not found"
  }
  return { sub, config: loadAppConfig(), extras: loadExtras() };
}

routeLinksThroughTelegram();

void boot().then((b) =>
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App boot={b} />
    </StrictMode>,
  ),
);
