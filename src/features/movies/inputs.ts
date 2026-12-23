import { z } from "zod";

import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/features/movies/domain";

const emptyToUndefined = (value: unknown) => (value === "" || value === null ? undefined : value);

const yearSchema = z
  .string()
  .regex(/^\d{4}$/, "Year must have 4 digits")
  .transform(Number);

const sizeOptions: readonly number[] = PAGE_SIZE_OPTIONS;

export const listMoviesInputSchema = z.object({
  page: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(0, "Page must be 0 or greater").default(0),
  ),
  size: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number()
      .refine((size) => sizeOptions.includes(size), "Unsupported page size")
      .default(DEFAULT_PAGE_SIZE),
  ),
  year: z.preprocess(emptyToUndefined, yearSchema.optional()),
  winner: z.preprocess(
    emptyToUndefined,
    z
      .enum(["true", "false"], "Winner must be true or false")
      .transform((winner) => winner === "true")
      .optional(),
  ),
});

export const winnersByYearInputSchema = z.object({ year: yearSchema });
