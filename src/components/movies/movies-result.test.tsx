import { render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { MoviesResult } from "@/components/movies/movies-result";
import { getDictionary } from "@/i18n/get-dictionary";
import { AppError } from "@/lib/app-error";
import { failing } from "@/test-utils/failing";

const data = vi.hoisted(() => ({
  load: (async () => ({})) as (filters: unknown) => Promise<unknown>,
  calls: [] as unknown[],
}));
vi.mock("@/features/movies/movies-list-data", () => ({
  getMoviesPage: (filters: unknown) => {
    data.calls.push(filters);
    return data.load(filters);
  },
}));
vi.mock("@/components/movies/pagination", () => ({
  Pagination: ({ current, total, summary }: { current: number; total: number; summary?: { from: number; to: number; total: number } }) => (
    <p>{`pagina ${current} de ${total}${summary ? `: ${summary.from}-${summary.to} de ${summary.total}` : ""}`}</p>
  ),
}));

vi.mock("@/components/movies/result-announcement", () => ({
  ResultAnnouncement: ({ text }: { text: string }) => <i data-testid="announcement" data-text={text} />,
}));

const { movies, dashboard } = getDictionary("pt");
const movie = { id: 36, year: 1986, title: "Howard the Duck", studios: [], producers: [], winner: true };
const page = { content: [movie], totalElements: 206, totalPages: 14, number: 1, size: 15 };
const ok = (value: typeof page) => async () => ({ status: "ok", page: value });

const renderResult = async (values: Record<string, string | string[]> = {}) =>
  render(await MoviesResult({ texts: movies, loadError: dashboard.loadError, searchParams: Promise.resolve(values) }));

describe("MoviesResult", () => {
  beforeEach(() => {
    data.calls = [];
    data.load = ok(page);
  });

  it("passes the filters from the URL to the cached loader", async () => {
    await renderResult({ page: "3", size: "30", year: "1986", winner: "true" });

    expect(data.calls).toEqual([{ page: "3", size: "30", year: "1986", winner: "true" }]);
  });

  it("uses the first value when a filter is repeated in the URL", async () => {
    await renderResult({ year: ["1986", "1990"] });

    expect(data.calls).toEqual([expect.objectContaining({ year: "1986" })]);
  });

  it("renders the movies and the pagination summary", async () => {
    await renderResult({ page: "2" });

    expect(screen.getAllByText("Howard the Duck").length).toBeGreaterThan(0);
    expect(screen.getByText("pagina 2 de 14: 16-16 de 206")).toBeInTheDocument();
  });

  it("announces the result summary to screen readers", async () => {
    await renderResult({ page: "2" });

    expect(screen.getByTestId("announcement")).toHaveAttribute("data-text", "Mostrando 16–16 de 206 filmes");
  });

  it("says when no movie matches the filters", async () => {
    data.load = ok({ ...page, content: [], totalElements: 0, totalPages: 0, number: 0 });
    await renderResult({ year: "1900" });

    expect(screen.getByText(movies.empty)).toBeInTheDocument();
    expect(screen.getByTestId("announcement")).toHaveAttribute("data-text", movies.empty);
  });

  it("keeps the pagination when the requested page is past the end", async () => {
    data.load = ok({ ...page, content: [], number: 98 });
    await renderResult({ page: "99" });

    expect(screen.getByText(movies.empty)).toBeInTheDocument();
    expect(screen.getByText("pagina 99 de 14")).toBeInTheDocument();
  });

  it("explains invalid filters", async () => {
    data.load = async () => ({ status: "invalid" });
    await renderResult({ year: "abc" });

    expect(screen.getByText(movies.invalid)).toBeInTheDocument();
    expect(screen.getByTestId("announcement")).toHaveAttribute("data-text", movies.invalid);
  });

  it("keeps the skeleton and opens the error toast when the API fails", async () => {
    data.load = failing(new AppError("down", 502));
    await renderResult();

    expect(screen.getByRole("status", { name: movies.loading })).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith(
      dashboard.loadError.toast,
      expect.objectContaining({ id: "load-error", duration: Infinity }),
    );
  });
});
