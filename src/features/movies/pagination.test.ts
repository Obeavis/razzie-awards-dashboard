import { describe, expect, it } from "vitest";

import { pageWindow } from "@/features/movies/pagination";

describe("pageWindow", () => {
  it("lists every page when there are few", () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("collapses the far end near the first page", () => {
    expect(pageWindow(1, 14)).toEqual([1, 2, 3, 4, 5, "gap", 14]);
    expect(pageWindow(4, 14)).toEqual([1, 2, 3, 4, 5, "gap", 14]);
  });

  it("collapses both ends in the middle", () => {
    expect(pageWindow(8, 14)).toEqual([1, "gap", 7, 8, 9, "gap", 14]);
  });

  it("collapses the start near the last page", () => {
    expect(pageWindow(14, 14)).toEqual([1, "gap", 10, 11, 12, 13, 14]);
    expect(pageWindow(11, 14)).toEqual([1, "gap", 10, 11, 12, 13, 14]);
  });
});
