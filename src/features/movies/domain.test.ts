import { describe, expect, it } from "vitest";

import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS, topStudios } from "@/features/movies/domain";

const studios = [
  { name: "MGM", winCount: 3 },
  { name: "Columbia Pictures", winCount: 7 },
  { name: "Warner Bros.", winCount: 5 },
  { name: "Paramount Pictures", winCount: 6 },
];

describe("topStudios", () => {
  it("returns the three studios with the most wins, in descending order", () => {
    expect(topStudios(studios).map((studio) => studio.name)).toEqual([
      "Columbia Pictures",
      "Paramount Pictures",
      "Warner Bros.",
    ]);
  });

  it("breaks ties by name", () => {
    const tied = [
      { name: "Zeta", winCount: 2 },
      { name: "Alpha", winCount: 2 },
    ];
    expect(topStudios(tied).map((studio) => studio.name)).toEqual(["Alpha", "Zeta"]);
  });

  it("respects a custom limit and does not mutate the input", () => {
    const copy = [...studios];
    expect(topStudios(studios, 1)).toHaveLength(1);
    expect(studios).toEqual(copy);
  });

  it("returns fewer items when there are not enough studios", () => {
    expect(topStudios([{ name: "MGM", winCount: 1 }])).toHaveLength(1);
    expect(topStudios([])).toEqual([]);
  });
});

describe("page size options", () => {
  it("includes the default page size", () => {
    expect(PAGE_SIZE_OPTIONS).toContain(DEFAULT_PAGE_SIZE);
  });
});
