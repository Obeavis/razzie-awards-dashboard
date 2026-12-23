import { describe, expect, it } from "vitest";

import { listMoviesInputSchema, winnersByYearInputSchema } from "@/features/movies/inputs";
import { AppError } from "@/lib/app-error";
import { parseInput } from "@/lib/parse-input";

describe("listMoviesInputSchema", () => {
  it("applies defaults when nothing is informed", () => {
    expect(parseInput(listMoviesInputSchema, {})).toEqual({
      page: 0,
      size: 15,
      year: undefined,
      winner: undefined,
    });
  });

  it("converts search params strings into typed values", () => {
    expect(
      parseInput(listMoviesInputSchema, { page: "2", size: "30", year: "1986", winner: "true" }),
    ).toEqual({ page: 2, size: 30, year: 1986, winner: true });
  });

  it("treats empty strings as not informed", () => {
    expect(
      parseInput(listMoviesInputSchema, { page: "", size: "", year: "", winner: "" }),
    ).toEqual({ page: 0, size: 15, year: undefined, winner: undefined });
  });

  it("maps winner=false to false, not to undefined", () => {
    expect(parseInput(listMoviesInputSchema, { winner: "false" }).winner).toBe(false);
  });

  it.each([10, 15, 30, 50, 100])("accepts page size %i", (size) => {
    expect(parseInput(listMoviesInputSchema, { size: String(size) }).size).toBe(size);
  });

  it.each([
    ["size", "0"],
    ["size", "20"],
    ["size", "500"],
    ["size", "abc"],
    ["page", "-1"],
    ["page", "1.5"],
    ["page", "abc"],
    ["year", "86"],
    ["year", "19860"],
    ["year", "abcd"],
    ["winner", "maybe"],
  ])("rejects %s=%s with a 422 on that field", (field, value) => {
    try {
      parseInput(listMoviesInputSchema, { [field]: value });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect((error as AppError).status).toBe(422);
      expect(Object.keys((error as AppError).fields ?? {})).toEqual([field]);
    }
  });
});

describe("winnersByYearInputSchema", () => {
  it("converts the year to a number", () => {
    expect(parseInput(winnersByYearInputSchema, { year: "2015" })).toEqual({ year: 2015 });
  });

  it("requires a year with 4 digits", () => {
    expect(() => parseInput(winnersByYearInputSchema, {})).toThrow(AppError);
    expect(() => parseInput(winnersByYearInputSchema, { year: "15" })).toThrow(AppError);
  });
});
