import "server-only";

import { cacheLife } from "next/cache";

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
