import { describe, expect, it } from "vitest";

import { pick, readSubscription } from "./panel";

const encode = (value: unknown) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(value))));

describe("readSubscription", () => {
  it("decodes the server's base64 JSON, non-ASCII included", () => {
    const sub = readSubscription(
      encode({ response: { isFound: true, user: { username: "иван", userStatus: "ACTIVE" }, subscriptionUrl: "https://s.example/x" } }),
    );
    expect(sub).toMatchObject({ username: "иван", userStatus: "ACTIVE", subscriptionUrl: "https://s.example/x" });
  });

  it("is null for a link that points at no user", () => {
    expect(readSubscription(encode({ response: { isFound: false } }))).toBeNull();
  });
});

describe("pick", () => {
  it("takes the language, then English, then any", () => {
    expect(pick({ en: "Get", ru: "Скачать" }, "ru")).toBe("Скачать");
    expect(pick({ en: "Get", fa: "x" }, "ru")).toBe("Get");
    expect(pick({ fa: "x" }, "ru")).toBe("x");
  });
});
