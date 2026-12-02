import type { Subscription } from "./panel";

// the cabinet's rules for its subscription card, on what the panel hands the page

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const SOON_DAYS = 3;
// the shop stores "no end date" as a date in this year or later
const UNLIMITED_EXPIRE_YEAR = 2099;

export type Alert = "error" | "warning" | null;
export type Notice = "disabled" | "expiredTraffic" | "expired" | "trafficOut" | "bothSoon" | "daysSoon" | "trafficSoon";
export type Hint = "keepUntil" | "keep" | "back" | "disabled";

export const isUnlimited = (sub: Subscription) => new Date(sub.expiresAt).getUTCFullYear() >= UNLIMITED_EXPIRE_YEAR;

// whole days, rounded up, so "0.4 days left" still reads as one day
const daysLeft = (sub: Subscription, now: Date) => Math.max(0, Math.ceil((new Date(sub.expiresAt).getTime() - now.getTime()) / DAY_MS));

/** "N days" turns to hours, then minutes, as the time left does. */
export function timeLeft(sub: Subscription, now: Date): { unit: "days" | "hours" | "minutes"; count: number } {
  const ms = new Date(sub.expiresAt).getTime() - now.getTime();
  if (ms <= 0 || ms >= DAY_MS) return { unit: "days", count: daysLeft(sub, now) };
  if (ms >= HOUR_MS) return { unit: "hours", count: Math.floor(ms / HOUR_MS) };
  return { unit: "minutes", count: Math.ceil(ms / 60_000) };
}

/** Used share of the traffic, 0..1; null without a limit. */
export function trafficRatio(sub: Subscription): number | null {
  const limit = Number(sub.trafficLimitBytes);
  return limit > 0 ? Math.min(1, Number(sub.trafficUsedBytes) / limit) : null;
}

const isExpired = (sub: Subscription, now: Date) => sub.userStatus === "EXPIRED" || new Date(sub.expiresAt).getTime() <= now.getTime();

/** Red once it ended or on its last day, orange in its last three. */
export function daysAlert(sub: Subscription, now: Date): Alert {
  if (isExpired(sub, now) || (!isUnlimited(sub) && daysLeft(sub, now) <= 1)) return "error";
  return !isUnlimited(sub) && daysLeft(sub, now) <= SOON_DAYS ? "warning" : null;
}

/** Red over 90% used or once the panel has limited it, orange from 60%. */
export function trafficAlert(sub: Subscription): Alert {
  const ratio = trafficRatio(sub) ?? 0;
  if (sub.userStatus === "LIMITED" || ratio > 0.9) return "error";
  return ratio >= 0.6 ? "warning" : null;
}

export const trafficOut = (sub: Subscription) => sub.userStatus === "LIMITED" || trafficRatio(sub) === 1;

/** The louder of the days and the traffic; a disabled one has nothing to hurry about. */
export function cardAlert(sub: Subscription, now: Date): Alert {
  if (sub.userStatus === "DISABLED") return null;
  const days = daysAlert(sub, now);
  const traffic = trafficAlert(sub);
  return days === "error" || traffic === "error" ? "error" : (days ?? traffic);
}

/** The color a subscription that doesn't work shows outside its card: the card's alert, grey when switched off. */
export function inactiveTone(sub: Subscription, now: Date): "error" | "warning" | "muted" {
  return cardAlert(sub, now) ?? "muted";
}

/** What the strip at the card's foot says, the worst first; null: nothing wrong, no strip. */
export function cardNotice(sub: Subscription, now: Date): Notice | null {
  if (sub.userStatus === "DISABLED") return "disabled";
  const expired = isExpired(sub, now);
  const out = trafficOut(sub);
  if (expired && out) return "expiredTraffic";
  if (expired) return "expired";
  if (out) return "trafficOut";
  const days = daysAlert(sub, now) !== null;
  const traffic = trafficAlert(sub) !== null;
  if (days && traffic) return "bothSoon";
  if (days) return "daysSoon";
  return traffic ? "trafficSoon" : null;
}

/** The strip's second line: keep access while it lasts, get it back once lost. */
export const NOTICE_HINT: Record<Notice, Hint> = {
  disabled: "disabled",
  expiredTraffic: "back",
  expired: "back",
  trafficOut: "back",
  bothSoon: "keepUntil",
  daysSoon: "keepUntil",
  trafficSoon: "keep",
};

/** The line under an inactive subscription's title: how to fix it, or that renewing can't now (the shop sells nothing). */
export function inactiveHint(kind: "expired" | "limited" | "disabled", canBuy: boolean) {
  return kind !== "disabled" && !canBuy ? "renewUnavailable" : (`${kind}Hint` as const);
}
