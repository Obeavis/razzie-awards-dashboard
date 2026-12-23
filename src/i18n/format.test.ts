import { describe, expect, it } from "vitest";

import { fill, plural } from "@/i18n/format";

describe("fill", () => {
  it("replaces every placeholder", () => {
    expect(fill("from {a} to {b} ({a})", { a: 1, b: "x" })).toBe("from 1 to x (1)");
  });
});

describe("plural", () => {
  const forms = { one: "{count} year", other: "{count} years" };

  it("uses the singular form for one", () => {
    expect(plural("en", 1, forms)).toBe("1 year");
  });

  it("uses the plural form for other counts", () => {
    expect(plural("en", 13, forms)).toBe("13 years");
  });

  it("follows the language rules", () => {
    expect(plural("pt", 1, { one: "{count} ano", other: "{count} anos" })).toBe("1 ano");
    expect(plural("pt", 13, { one: "{count} ano", other: "{count} anos" })).toBe("13 anos");
  });
});
