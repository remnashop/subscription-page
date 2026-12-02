import { describe, expect, it } from "vitest";

import { cardAlert, cardNotice, inactiveHint, timeLeft, trafficRatio } from "./card";
import type { Subscription } from "./panel";

const NOW = new Date("2026-12-01T12:00:00Z");
const GB = 1024 ** 3;
const sub = (over: Partial<Subscription> = {}): Subscription => ({
  username: "u",
  userStatus: "ACTIVE",
  isActive: true,
  daysLeft: 0,
  expiresAt: "2027-01-01T12:00:00Z",
  trafficUsedBytes: "0",
  trafficLimitBytes: "0",
  subscriptionUrl: "https://s.example/x",
  ...over,
});

describe("card", () => {
  it("a fine subscription has no strip", () => {
    expect(cardNotice(sub(), NOW)).toBeNull();
    expect(cardAlert(sub(), NOW)).toBeNull();
  });

  it("warns in the last three days, alarms on the last", () => {
    expect(cardNotice(sub({ expiresAt: "2026-12-03T12:00:00Z" }), NOW)).toBe("daysSoon");
    expect(cardAlert(sub({ expiresAt: "2026-12-03T12:00:00Z" }), NOW)).toBe("warning");
    expect(cardAlert(sub({ expiresAt: "2026-12-02T06:00:00Z" }), NOW)).toBe("error");
    expect(timeLeft(sub({ expiresAt: "2026-12-01T17:30:00Z" }), NOW)).toEqual({ unit: "hours", count: 5 });
  });

  it("names the traffic from 60% used and once it is out", () => {
    const used = (gb: number) => sub({ trafficLimitBytes: String(10 * GB), trafficUsedBytes: String(gb * GB) });
    expect(trafficRatio(used(5))).toBe(0.5);
    expect(cardNotice(used(6), NOW)).toBe("trafficSoon");
    expect(cardNotice(used(10), NOW)).toBe("trafficOut");
    expect(cardNotice(sub({ userStatus: "LIMITED" }), NOW)).toBe("trafficOut");
    expect(trafficRatio(sub())).toBeNull();
  });

  it("an ended one, and one ended with its traffic out", () => {
    expect(cardNotice(sub({ userStatus: "EXPIRED", expiresAt: "2026-11-20T00:00:00Z" }), NOW)).toBe("expired");
    expect(cardNotice(sub({ userStatus: "EXPIRED", expiresAt: "2026-11-20T00:00:00Z", trafficLimitBytes: "10", trafficUsedBytes: "10" }), NOW)).toBe(
      "expiredTraffic",
    );
  });

  it("a disabled one says so without an alarm; one with no end date never runs out", () => {
    expect(cardNotice(sub({ userStatus: "DISABLED" }), NOW)).toBe("disabled");
    expect(cardAlert(sub({ userStatus: "DISABLED" }), NOW)).toBeNull();
    expect(cardNotice(sub({ expiresAt: "2099-12-31T00:00:00Z" }), NOW)).toBeNull();
  });
});

describe("inactiveHint", () => {
  it("says renewing is unavailable while the shop doesn't sell, except for a disabled one", () => {
    expect(inactiveHint("expired", true)).toBe("expiredHint");
    expect(inactiveHint("limited", false)).toBe("renewUnavailable");
    expect(inactiveHint("disabled", false)).toBe("disabledHint");
  });
});
