// `npm run dev` without the subscription page in front: a made-up subscription (?status=EXPIRED|LIMITED|DISABLED|none,
// ?days=2 till it ends, ?used=7&limit=10 in GB)
// and the stock app config from public/dev. Never part of the build.
import type { Boot } from "../App";
import type { Subscription, UserStatus } from "../lib/panel";

export function devBoot(): Boot {
  const query = new URLSearchParams(location.search);
  const status = query.get("status") ?? "ACTIVE";
  const gb = (name: string, fallback: number) => String(Math.round(Number(query.get(name) ?? fallback) * 1024 ** 3));
  const days = query.get("days");
  const active = status === "ACTIVE";
  const sub: Subscription = {
    username: "rs_123456789",
    userStatus: status as UserStatus,
    isActive: active,
    daysLeft: active ? 188 : 0,
    expiresAt: days ? new Date(Date.now() + Number(days) * 86_400_000).toISOString() : active ? "2027-06-06T05:38:02.571Z" : "2026-11-28T10:00:00.000Z",
    trafficUsedBytes: gb("used", 12.4),
    trafficLimitBytes: gb("limit", status === "LIMITED" ? 12.4 : 0),
    subscriptionUrl: "https://sub.example.com/AbCdEfGh12345678",
  };
  return {
    sub: status === "none" ? null : sub,
    config: fetch("/dev/app-config.json").then((r) => r.json()),
    extras: fetch("/dev/remnashop.json").then((r) => r.json()),
  };
}
