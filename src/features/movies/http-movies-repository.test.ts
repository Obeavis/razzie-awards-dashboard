import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createHttpMoviesRepository } from "@/features/movies/http-movies-repository";

const BASE_URL = "http://api/movies";

const movie = {
  id: 1,
  year: 1980,
  title: "Can't Stop the Music",
  studios: ["Associated Film Distribution"],
  producers: ["Allan Carr"],
  winner: true,
};

function respondWith(body: unknown) {
  const fetchMock = vi.fn<typeof fetch>(async () => Response.json(body));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function requestedUrl(fetchMock: ReturnType<typeof respondWith>) {
  return new URL(String(fetchMock.mock.calls[0][0]));
}

describe("createHttpMoviesRepository", () => {
  const repository = createHttpMoviesRepository(BASE_URL);

  beforeEach(() => vi.unstubAllGlobals());
  afterEach(() => vi.unstubAllGlobals());

  it("requests a page with only the informed filters", async () => {
    const fetchMock = respondWith({
      content: [movie],
      totalElements: 1,
      totalPages: 1,
      number: 0,
      size: 15,
    });

    const page = await repository.listMovies({ page: 0, size: 15 });

    const url = requestedUrl(fetchMock);
    expect(url.pathname).toBe("/movies");
    expect(Object.fromEntries(url.searchParams)).toEqual({ page: "0", size: "15" });
    expect(page.content).toEqual([movie]);
  });

  it("sends year and winner=false when informed", async () => {
    const fetchMock = respondWith({
      content: [],
      totalElements: 0,
      totalPages: 0,
      number: 1,
      size: 30,
    });

    await repository.listMovies({ page: 1, size: 30, year: 1986, winner: false });

    expect(Object.fromEntries(requestedUrl(fetchMock).searchParams)).toEqual({
      page: "1",
      size: "30",
      year: "1986",
      winner: "false",
    });
  });

  it("unwraps the years with multiple winners", async () => {
    const fetchMock = respondWith({ years: [{ year: 1986, winnerCount: 2 }] });
    await expect(repository.yearsWithMultipleWinners()).resolves.toEqual([
      { year: 1986, winnerCount: 2 },
    ]);
    expect(requestedUrl(fetchMock).pathname).toBe("/movies/yearsWithMultipleWinners");
  });

  it("unwraps the studios with win count", async () => {
    const fetchMock = respondWith({ studios: [{ name: "MGM", winCount: 3 }] });
    await expect(repository.studiosWithWinCount()).resolves.toEqual([
      { name: "MGM", winCount: 3 },
    ]);
    expect(requestedUrl(fetchMock).pathname).toBe("/movies/studiosWithWinCount");
  });

  it("returns the producer intervals as they come", async () => {
    const interval = { producer: "Joel Silver", interval: 1, previousWin: 1990, followingWin: 1991 };
    const fetchMock = respondWith({ min: [interval], max: [] });
    await expect(repository.producerWinIntervals()).resolves.toEqual({ min: [interval], max: [] });
    expect(requestedUrl(fetchMock).pathname).toBe("/movies/maxMinWinIntervalForProducers");
  });

  it("requests the winners of a year", async () => {
    const fetchMock = respondWith([movie]);
    await expect(repository.winnersByYear(1980)).resolves.toEqual([movie]);
    const url = requestedUrl(fetchMock);
    expect(url.pathname).toBe("/movies/winnersByYear");
    expect(url.searchParams.get("year")).toBe("1980");
  });
});
