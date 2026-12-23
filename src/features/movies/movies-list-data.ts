import "server-only";

import { cacheLife } from "next/cache";

import { listMoviesInputSchema } from "@/features/movies/inputs";
import { moviesService } from "@/features/movies/server";

type MoviesPageFilters = {
  page?: string;
  size?: string;
  year?: string;
  winner?: string;
};

async function loadMoviesPage(query: { page: number; size: number; year?: string; winner?: string }) {
  "use cache";
  cacheLife("days");
  return moviesService.listMovies(query);
}

export async function getMoviesPage(filters: MoviesPageFilters) {
  const parsed = listMoviesInputSchema.safeParse({
    ...filters,
    page: filters.page ? Number(filters.page) - 1 : undefined,
  });
  if (!parsed.success) return { status: "invalid" } as const;

  const { page, size } = parsed.data;
  const result = await loadMoviesPage({ page, size, year: filters.year || undefined, winner: filters.winner || undefined });
  return { status: "ok", page: result } as const;
}
