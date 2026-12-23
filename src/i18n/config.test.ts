import { describe, expect, it } from "vitest";

import { defaultLocale, hasLocale, htmlLang, localeNames, locales } from "@/i18n/config";

describe("hasLocale", () => {
  it.each(["pt", "en"])("accepts %s", (value) => {
    expect(hasLocale(value)).toBe(true);
  });

  it.each(["", "fr", "pt-BR", "PT", "movies"])("rejects %j", (value) => {
    expect(hasLocale(value)).toBe(false);
  });
});

describe("locale config", () => {
  it("has a default locale that is supported", () => {
    expect(locales).toContain(defaultLocale);
  });

  it("defines an html lang and a name for every locale", () => {
    for (const locale of locales) {
      expect(htmlLang[locale]).toBeTruthy();
      expect(localeNames[locale]).toBeTruthy();
    }
  });
});
