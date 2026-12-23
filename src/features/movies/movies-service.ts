import { topStudios } from "@/features/movies/domain";
import { listMoviesInputSchema, winnersByYearInputSchema } from "@/features/movies/inputs";
import type { MoviesRepository } from "@/features/movies/movies-repository";
import { parseInput } from "@/lib/parse-input";

export function createMoviesService(repository: MoviesRepository) {
  return {
    listMovies: async (input: unknown) =>
      repository.listMovies(parseInput(listMoviesInputSchema, input)),

    yearsWithMultipleWinners: () => repository.yearsWithMultipleWinners(),

    topStudios: async () => topStudios(await repository.studiosWithWinCount()),

    producerIntervals: () => repository.producerWinIntervals(),

    winnersByYear: async (input: unknown) =>
      repository.winnersByYear(parseInput(winnersByYearInputSchema, input).year),
  };
}

export type MoviesService = ReturnType<typeof createMoviesService>;
