import { z } from "zod";

export const movieSchema = z.object({
  id: z.number(),
  year: z.number(),
  title: z.string(),
  studios: z.array(z.string()),
  producers: z.array(z.string()),
  winner: z.boolean(),
});

export const moviesPageSchema = z.object({
  content: z.array(movieSchema),
  totalElements: z.number(),
  totalPages: z.number(),
  number: z.number(),
  size: z.number(),
});

const yearWinnerCountSchema = z.object({
  year: z.number(),
  winnerCount: z.number(),
});

const studioWinCountSchema = z.object({
  name: z.string(),
  winCount: z.number(),
});

const producerIntervalSchema = z.object({
  producer: z.string(),
  interval: z.number(),
  previousWin: z.number(),
  followingWin: z.number(),
});

export const yearsWithMultipleWinnersSchema = z.object({
  years: z.array(yearWinnerCountSchema),
});

export const studiosWithWinCountSchema = z.object({
  studios: z.array(studioWinCountSchema),
});

export const producerIntervalsSchema = z.object({
  min: z.array(producerIntervalSchema),
  max: z.array(producerIntervalSchema),
});

export const winnersByYearSchema = z.array(movieSchema);

export type Movie = z.infer<typeof movieSchema>;
export type MoviesPage = z.infer<typeof moviesPageSchema>;
export type YearWinnerCount = z.infer<typeof yearWinnerCountSchema>;
export type StudioWinCount = z.infer<typeof studioWinCountSchema>;
export type ProducerIntervals = z.infer<typeof producerIntervalsSchema>;
