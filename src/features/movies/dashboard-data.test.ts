import { beforeEach, describe, expect, it, vi } from "vitest";

import { getWinnersByYear } from "@/features/movies/dashboard-data";
import { moviesService } from "@/features/movies/server";
import { AppError } from "@/lib/app-error";
import { failing } from "@/test-utils/failing";

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));
vi.mock("@/features/movies/server", () => ({ moviesService: { winnersByYear: vi.fn() } }));

const movie = { id: 36, year: 1986, title: "Howard the Duck", studios: [], producers: [], winner: true };

describe("getWinnersByYear", () => {
  beforeEach(() => Object.assign(moviesService, { winnersByYear: vi.fn() }));

  it("returns the winners of a valid year", async () => {
    vi.mocked(moviesService.winnersByYear).mockResolvedValue([movie]);

    expect(await getWinnersByYear("1986")).toEqual({ status: "ok", winners: [movie] });
    expect(moviesService.winnersByYear).toHaveBeenCalledWith({ year: "1986" });
  });

  it.each(["abc", "86", "19860", "1986x", ""])("returns invalid without calling the API for %j", async (year) => {
    expect(await getWinnersByYear(year)).toEqual({ status: "invalid" });
    expect(moviesService.winnersByYear).not.toHaveBeenCalled();
  });

  it("lets API failures through so they are not cached", async () => {
    Object.assign(moviesService, { winnersByYear: failing(new AppError("down", 502)) });

    await expect(getWinnersByYear("1986")).rejects.toThrow("down");
  });
});
