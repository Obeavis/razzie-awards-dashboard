import { render, screen, within } from "@testing-library/react";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { YearsPanel, YearsTable } from "@/components/dashboard/years-panel";
import type { YearWinnerCount } from "@/features/movies/schemas";
import { getDictionary } from "@/i18n/get-dictionary";
import { AppError } from "@/lib/app-error";
import { failing } from "@/test-utils/failing";

const data = vi.hoisted(() => ({ load: async (): Promise<unknown> => [] }));
vi.mock("@/features/movies/dashboard-data", () => ({
  getYearsWithMultipleWinners: () => data.load(),
}));

const { dashboard } = getDictionary("pt");

beforeEach(() => {
  data.load = async () => [] as YearWinnerCount[];
});

describe("YearsTable", () => {
  it("lists each year with its winner count", async () => {
    data.load = async () => [
      { year: 1986, winnerCount: 2 },
      { year: 1990, winnerCount: 2 },
    ];
    render(await YearsTable({ texts: dashboard }));

    const table = screen.getByRole("table", { name: dashboard.years.title });
    expect(within(table).getAllByRole("row")).toHaveLength(3);
    expect(within(table).getByRole("cell", { name: "1986" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: dashboard.years.winners })).toBeInTheDocument();
  });

  it("shows a message when the data cannot be loaded", async () => {
    data.load = failing(new AppError("down", 502));
    render(await YearsTable({ texts: dashboard }));

    const status = screen.getByRole("status", { name: dashboard.loading });
    expect(status).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith(
      dashboard.loadError.toast,
      expect.objectContaining({ id: "load-error", duration: Infinity }),
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});

describe("YearsPanel", () => {
  it("is a region named by its title", () => {
    render(<YearsPanel texts={dashboard} />);
    expect(screen.getByRole("region", { name: dashboard.years.title })).toBeInTheDocument();
  });
});
