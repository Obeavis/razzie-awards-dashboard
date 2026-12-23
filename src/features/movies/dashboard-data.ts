import "server-only";

import { cacheLife } from "next/cache";

import { winnersByYearInputSchema } from "@/features/movies/inputs";
import { moviesService } from "@/features/movies/server";

export async function getYearsWithMultipleWinners() {
  "use cache";
  cacheLife("days");
  return moviesService.yearsWithMultipleWinners();
}

export async function getTopStudios() {
  "use cache";
  cacheLife("days");
  return moviesService.topStudios();
}

export async function getProducerIntervals() {
  "use cache";
  cacheLife("days");
  return moviesService.producerIntervals();
}

async function loadWinnersByYear(year: string) {
  "use cache";
  cacheLife("days");
  return moviesService.winnersByYear({ year });
}

export async function getWinnersByYear(year: string) {
  if (!winnersByYearInputSchema.safeParse({ year }).success) return { status: "invalid" } as const;
  return { status: "ok", winners: await loadWinnersByYear(year) } as const;
}
