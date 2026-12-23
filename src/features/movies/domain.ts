import type { StudioWinCount } from "@/features/movies/schemas";

export const PAGE_SIZE_OPTIONS = [10, 15, 30, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 15;

export function topStudios(studios: StudioWinCount[], limit = 3): StudioWinCount[] {
  return [...studios]
    .sort((a, b) => b.winCount - a.winCount || a.name.localeCompare(b.name))
    .slice(0, limit);
}
