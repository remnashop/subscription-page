import { describe, expect, it } from "vitest";

import { languageName } from "./i18n";

describe("languageName", () => {
  it("names a language in itself, capitalized", () => {
    expect(languageName("ru")).toBe("Русский");
    expect(languageName("en")).toBe("English");
  });
});
