import { describe, expect, it, vi } from "vitest";

import type { MoviesRepository } from "@/features/movies/movies-repository";
import { createMoviesService } from "@/features/movies/movies-service";
import { AppError } from "@/lib/app-error";

const emptyPage = { content: [], totalElements: 0, totalPages: 0, number: 0, size: 15 };

function createFakeRepository(overrides: Partial<MoviesRepository> = {}): MoviesRepository {
  return {
    listMovies: vi.fn(async () => emptyPage),
    yearsWithMultipleWinners: vi.fn(async () => []),
    studiosWithWinCount: vi.fn(async () => []),
    producerWinIntervals: vi.fn(async () => ({ min: [], max: [] })),
    winnersByYear: vi.fn(async () => []),
    ...overrides,
  };
}

describe("moviesService.listMovies", () => {
  it("validates the input and sends typed values to the repository", async () => {
    const repository = createFakeRepository();
    const service = createMoviesService(repository);

    await service.listMovies({ page: "1", size: "50", year: "1990", winner: "true" });

    expect(repository.listMovies).toHaveBeenCalledWith({
      page: 1,
      size: 50,
      year: 1990,
      winner: true,
    });
  });

  it("does not call the repository when the input is invalid", async () => {
    const repository = createFakeRepository();
    const service = createMoviesService(repository);

    await expect(service.listMovies({ size: "0" })).rejects.toBeInstanceOf(AppError);
    expect(repository.listMovies).not.toHaveBeenCalled();
  });
});

describe("moviesService.topStudios", () => {
  it("returns the three studios with the most wins", async () => {
    const repository = createFakeRepository({
      studiosWithWinCount: vi.fn(async () => [
        { name: "A", winCount: 1 },
        { name: "B", winCount: 4 },
        { name: "C", winCount: 3 },
        { name: "D", winCount: 2 },
      ]),
    });

    const result = await createMoviesService(repository).topStudios();

    expect(result.map((studio) => studio.name)).toEqual(["B", "C", "D"]);
  });
});

describe("moviesService.winnersByYear", () => {
  it("sends the year as a number to the repository", async () => {
    const repository = createFakeRepository();
    await createMoviesService(repository).winnersByYear({ year: "2015" });
    expect(repository.winnersByYear).toHaveBeenCalledWith(2015);
  });

  it("rejects an invalid year before calling the repository", async () => {
    const repository = createFakeRepository();
    await expect(createMoviesService(repository).winnersByYear({ year: "20" })).rejects.toBeInstanceOf(
      AppError,
    );
    expect(repository.winnersByYear).not.toHaveBeenCalled();
  });
});

describe("moviesService passthrough", () => {
  it("returns the repository data for years and intervals", async () => {
    const years = [{ year: 1986, winnerCount: 2 }];
    const intervals = { min: [], max: [] };
    const service = createMoviesService(
      createFakeRepository({
        yearsWithMultipleWinners: vi.fn(async () => years),
        producerWinIntervals: vi.fn(async () => intervals),
      }),
    );

    await expect(service.yearsWithMultipleWinners()).resolves.toEqual(years);
    await expect(service.producerIntervals()).resolves.toEqual(intervals);
  });
});
