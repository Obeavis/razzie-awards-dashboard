import { describe, expect, it } from "vitest";

import {
  moviesPageSchema,
  producerIntervalsSchema,
  studiosWithWinCountSchema,
  winnersByYearSchema,
  yearsWithMultipleWinnersSchema,
} from "@/features/movies/schemas";

const movie = {
  id: 1,
  year: 1980,
  title: "Can't Stop the Music",
  studios: ["Associated Film Distribution"],
  producers: ["Allan Carr"],
  winner: true,
};

describe("schemas", () => {
  it("accepts a page and ignores the pagination metadata we do not use", () => {
    const parsed = moviesPageSchema.parse({
      content: [movie],
      totalElements: 206,
      totalPages: 14,
      number: 0,
      size: 15,
      pageable: { offset: 0 },
      first: true,
    });
    expect(parsed).not.toHaveProperty("pageable");
    expect(parsed.content).toEqual([movie]);
  });

  it("rejects a movie with a wrong field type", () => {
    expect(moviesPageSchema.safeParse({
      content: [{ ...movie, winner: "yes" }],
      totalElements: 1,
      totalPages: 1,
      number: 0,
      size: 15,
    }).success).toBe(false);
  });

  it("accepts the winners of a year as a list", () => {
    expect(winnersByYearSchema.parse([movie])).toEqual([movie]);
    expect(winnersByYearSchema.safeParse(movie).success).toBe(false);
  });

  it("accepts the dashboard payloads", () => {
    expect(yearsWithMultipleWinnersSchema.parse({ years: [{ year: 1986, winnerCount: 2 }] }).years).toHaveLength(1);
    expect(studiosWithWinCountSchema.parse({ studios: [{ name: "MGM", winCount: 3 }] }).studios).toHaveLength(1);
    expect(
      producerIntervalsSchema.parse({
        min: [{ producer: "Joel Silver", interval: 1, previousWin: 1990, followingWin: 1991 }],
        max: [],
      }).min,
    ).toHaveLength(1);
  });
});
