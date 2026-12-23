import { describe, expect, it } from "vitest";

import { locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

function leaves(value: unknown, path = ""): Array<[string, unknown]> {
  if (typeof value !== "object" || value === null) return [[path, value]];
  return Object.entries(value).flatMap(([key, child]) =>
    leaves(child, path ? `${path}.${key}` : key),
  );
}

describe("dictionaries", () => {
  it("have the same keys in every locale", () => {
    const [first, ...others] = locales.map((locale) =>
      leaves(getDictionary(locale)).map(([key]) => key),
    );
    for (const keys of others) expect(keys).toEqual(first);
  });

  it.each(locales)("%s has no empty text", (locale) => {
    for (const [key, text] of leaves(getDictionary(locale))) {
      expect(typeof text, key).toBe("string");
      expect((text as string).trim(), key).not.toBe("");
    }
  });
});
