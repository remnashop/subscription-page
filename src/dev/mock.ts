// `npm run dev` without the subscription page in front: a made-up subscription (?status=EXPIRED|LIMITED|DISABLED|none)
// and the stock app config from public/dev. Never part of the build.
import type { Boot } from "../App";
import type { Subscription, UserStatus } from "../lib/panel";

export function devBoot(): Boot {
  const status = new URLSearchParams(location.search).get("status") ?? "ACTIVE";
  const active = status === "ACTIVE";
  const sub: Subscription = {
    username: "rs_123456789",
    userStatus: status as UserStatus,
    isActive: active,
    daysLeft: active ? 188 : 0,
    expiresAt: active ? "2027-06-06T05:38:02.571Z" : "2026-11-28T10:00:00.000Z",
    trafficUsedBytes: String(13_314_398_618),
    trafficLimitBytes: status === "LIMITED" ? String(53_687_091_200) : "0",
    subscriptionUrl: "https://sub.example.com/AbCdEfGh12345678",
  };
  return {
    sub: status === "none" ? null : sub,
    config: fetch("/dev/app-config.json").then((r) => r.json()),
    extras: fetch("/dev/remnashop.json").then((r) => r.json()),
  };
}
