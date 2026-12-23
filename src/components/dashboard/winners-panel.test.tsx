import { render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { WinnersPanel, WinnersResult } from "@/components/dashboard/winners-panel";
import { moviesService } from "@/features/movies/server";
import { getDictionary } from "@/i18n/get-dictionary";
import { AppError } from "@/lib/app-error";
import { failing } from "@/test-utils/failing";

vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@/features/movies/server", () => ({ moviesService: { winnersByYear: vi.fn() } }));

const { dashboard } = getDictionary("pt");
const params = (year?: string | string[]) => Promise.resolve({ year });
const movie = { id: 36, year: 1986, title: "Howard the Duck", studios: [], producers: [], winner: true };

describe("WinnersResult", () => {
  beforeEach(() => Object.assign(moviesService, { winnersByYear: vi.fn() }));

  it("asks for a year and does not call the API when none is given", async () => {
    render(await WinnersResult({ texts: dashboard, searchParams: params() }));

    expect(screen.getByText(dashboard.winners.hint)).toBeInTheDocument();
    expect(moviesService.winnersByYear).not.toHaveBeenCalled();
  });

  it("lists the winners of the searched year", async () => {
    vi.mocked(moviesService.winnersByYear).mockResolvedValue([movie]);
    render(await WinnersResult({ texts: dashboard, searchParams: params("1986") }));

    expect(moviesService.winnersByYear).toHaveBeenCalledWith({ year: "1986" });
    expect(screen.getByRole("cell", { name: "Howard the Duck" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "36" })).toBeInTheDocument();
  });

  it("uses the first value when the year is repeated in the URL", async () => {
    vi.mocked(moviesService.winnersByYear).mockResolvedValue([movie]);
    await WinnersResult({ texts: dashboard, searchParams: params(["1986", "1990"]) });

    expect(moviesService.winnersByYear).toHaveBeenCalledWith({ year: "1986" });
  });

  it("says when the year has no winners", async () => {
    vi.mocked(moviesService.winnersByYear).mockResolvedValue([]);
    render(await WinnersResult({ texts: dashboard, searchParams: params("1985") }));

    expect(screen.getByText("Nenhum vencedor em 1985.")).toBeInTheDocument();
  });

  it("explains an invalid year", async () => {
    Object.assign(moviesService, { winnersByYear: failing(new AppError("Invalid", 422, { year: "x" })) });
    render(await WinnersResult({ texts: dashboard, searchParams: params("abc") }));

    expect(screen.getByText(dashboard.winners.invalid)).toBeInTheDocument();
  });

  it("shows a generic message when the API fails", async () => {
    Object.assign(moviesService, { winnersByYear: failing(new AppError("down", 502)) });
    render(await WinnersResult({ texts: dashboard, searchParams: params("1986") }));

    const status = screen.getByRole("status", { name: dashboard.loading });
    expect(status).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith(
      dashboard.loadError.toast,
      expect.objectContaining({ id: "load-error", duration: Infinity }),
    );
  });
});

describe("WinnersPanel", () => {
  it("has a labelled year field that submits to the locale root, and a submit button", () => {
    render(<WinnersPanel lang="en" texts={getDictionary("en").dashboard} searchParams={params()} />);

    const field = screen.getByLabelText("Year");
    expect(field).toHaveAttribute("name", "year");
    expect(field.closest("form")).toHaveAttribute("action", "/en");
    expect(screen.getByRole("button", { name: "Search" })).toHaveAttribute("type", "submit");
  });
});
