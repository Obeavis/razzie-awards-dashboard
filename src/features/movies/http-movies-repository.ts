import "server-only";

import { getApiBaseUrl } from "@/config/env";
import { fetchJson } from "@/features/movies/http-client";
import type { MoviesRepository } from "@/features/movies/movies-repository";
import {
  moviesPageSchema,
  producerIntervalsSchema,
  studiosWithWinCountSchema,
  winnersByYearSchema,
  yearsWithMultipleWinnersSchema,
} from "@/features/movies/schemas";

export function createHttpMoviesRepository(baseUrl = getApiBaseUrl()): MoviesRepository {
  return {
    listMovies({ page, size, year, winner }) {
      const params = new URLSearchParams({ page: String(page), size: String(size) });
      if (year !== undefined) params.set("year", String(year));
      if (winner !== undefined) params.set("winner", String(winner));
      return fetchJson(`${baseUrl}?${params}`, moviesPageSchema);
    },

    async yearsWithMultipleWinners() {
      const data = await fetchJson(`${baseUrl}/yearsWithMultipleWinners`, yearsWithMultipleWinnersSchema);
      return data.years;
    },

    async studiosWithWinCount() {
      const data = await fetchJson(`${baseUrl}/studiosWithWinCount`, studiosWithWinCountSchema);
      return data.studios;
    },

    producerWinIntervals() {
      return fetchJson(`${baseUrl}/maxMinWinIntervalForProducers`, producerIntervalsSchema);
    },

    winnersByYear(year) {
      return fetchJson(`${baseUrl}/winnersByYear?year=${year}`, winnersByYearSchema);
    },
  };
}
