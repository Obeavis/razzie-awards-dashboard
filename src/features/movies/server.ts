import "server-only";

import { createHttpMoviesRepository } from "@/features/movies/http-movies-repository";
import { createMoviesService } from "@/features/movies/movies-service";

export const moviesService = createMoviesService(createHttpMoviesRepository());
