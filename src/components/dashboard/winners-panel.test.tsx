import { render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { WinnersPanel, WinnersResult } from "@/components/dashboard/winners-panel";
import { getDictionary } from "@/i18n/get-dictionary";
import { AppError } from "@/lib/app-error";
import { failing } from "@/test-utils/failing";

const data = vi.hoisted(() => ({
  load: (async () => ({})) as (year: string) => Promise<unknown>,
  calls: [] as string[],
}));
vi.mock("@/features/movies/dashboard-data", () => ({
  getWinnersByYear: (year: string) => {
    data.calls.push(year);
    return data.load(year);
  },
}));

const { dashboard } = getDictionary("pt");
const params = (year?: string | string[]) => Promise.resolve({ year });
const ok = (winners: unknown[]) => async () => ({ status: "ok", winners });
const movie = { id: 36, year: 1986, title: "Howard the Duck", studios: [], producers: [], winner: true };

describe("WinnersResult", () => {
  beforeEach(() => {
    data.calls = [];
    data.load = ok([movie]);
  });

  it("asks for a year and does not call the API when none is given", async () => {
    render(await WinnersResult({ texts: dashboard, searchParams: params() }));

    expect(screen.getByText(dashboard.winners.hint)).toBeInTheDocument();
    expect(data.calls).toEqual([]);
  });

  it("lists the winners of the searched year", async () => {
    render(await WinnersResult({ texts: dashboard, searchParams: params("1986") }));

    expect(data.calls).toEqual(["1986"]);
    expect(screen.getByRole("cell", { name: "Howard the Duck" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "36" })).toBeInTheDocument();
  });

  it("uses the first value when the year is repeated in the URL", async () => {
    await WinnersResult({ texts: dashboard, searchParams: params(["1986", "1990"]) });

    expect(data.calls).toEqual(["1986"]);
  });

  it("says when the year has no winners", async () => {
    data.load = ok([]);
    render(await WinnersResult({ texts: dashboard, searchParams: params("1985") }));

    expect(screen.getByText("Nenhum vencedor em 1985.")).toBeInTheDocument();
  });

  it("explains an invalid year", async () => {
    data.load = async () => ({ status: "invalid" });
    render(await WinnersResult({ texts: dashboard, searchParams: params("abc") }));

    expect(screen.getByText(dashboard.winners.invalid)).toBeInTheDocument();
  });

  it("shows a generic message when the API fails", async () => {
    data.load = failing(new AppError("down", 502));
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
