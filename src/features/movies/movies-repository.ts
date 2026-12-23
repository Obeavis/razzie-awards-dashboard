import type {
  Movie,
  MoviesPage,
  ProducerIntervals,
  StudioWinCount,
  YearWinnerCount,
} from "@/features/movies/schemas";

export type ListMoviesQuery = {
  page: number;
  size: number;
  year?: number;
  winner?: boolean;
};

export interface MoviesRepository {
  listMovies(query: ListMoviesQuery): Promise<MoviesPage>;
  yearsWithMultipleWinners(): Promise<YearWinnerCount[]>;
  studiosWithWinCount(): Promise<StudioWinCount[]>;
  producerWinIntervals(): Promise<ProducerIntervals>;
  winnersByYear(year: number): Promise<Movie[]>;
}
