import { beforeEach, describe, expect, it, vi } from "vitest";

import { getMoviesPage } from "@/features/movies/movies-list-data";
import { moviesService } from "@/features/movies/server";
import { AppError } from "@/lib/app-error";
import { failing } from "@/test-utils/failing";

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));
vi.mock("@/features/movies/server", () => ({ moviesService: { listMovies: vi.fn() } }));

const page = { content: [], totalElements: 0, totalPages: 0, number: 0, size: 15 };

describe("getMoviesPage", () => {
  beforeEach(() => Object.assign(moviesService, { listMovies: vi.fn() }));

  it("turns the 1-based page of the URL into the API's 0-based page and fills the default size", async () => {
    vi.mocked(moviesService.listMovies).mockResolvedValue(page);

    expect(await getMoviesPage({ page: "3", year: "1986" })).toEqual({ status: "ok", page });
    expect(moviesService.listMovies).toHaveBeenCalledWith({ page: 2, size: 15, year: "1986", winner: undefined });
  });

  it("treats empty filters as absent", async () => {
    vi.mocked(moviesService.listMovies).mockResolvedValue(page);
    await getMoviesPage({ year: "", winner: "" });

    expect(moviesService.listMovies).toHaveBeenCalledWith({ page: 0, size: 15, year: undefined, winner: undefined });
  });

  it.each([{ year: "abc" }, { winner: "maybe" }, { size: "7" }, { page: "0" }, { page: "x" }])(
    "returns invalid without calling the API for %o",
    async (filters) => {
      expect(await getMoviesPage(filters)).toEqual({ status: "invalid" });
      expect(moviesService.listMovies).not.toHaveBeenCalled();
    },
  );

  it("lets API failures through so they are not cached", async () => {
    Object.assign(moviesService, { listMovies: failing(new AppError("down", 502)) });

    await expect(getMoviesPage({})).rejects.toThrow("down");
  });
});
