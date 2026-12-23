import { render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { describe, expect, it, vi } from "vitest";

import { IntervalsContent } from "@/components/dashboard/intervals-panel";
import { getDictionary } from "@/i18n/get-dictionary";
import { AppError } from "@/lib/app-error";
import { failing } from "@/test-utils/failing";

const data = vi.hoisted(() => ({ load: async (): Promise<unknown> => ({ max: [], min: [] }) }));
vi.mock("@/features/movies/dashboard-data", () => ({ getProducerIntervals: () => data.load() }));

const intervals = {
  max: [{ producer: "Matthew Vaughn", interval: 13, previousWin: 2002, followingWin: 2015 }],
  min: [{ producer: "Joel Silver", interval: 1, previousWin: 1990, followingWin: 1991 }],
};

describe("IntervalsContent", () => {
  it("shows the longest and the shortest interval in Portuguese", async () => {
    data.load = async () => intervals;
    const { dashboard } = getDictionary("pt");
    render(await IntervalsContent({ lang: "pt", texts: dashboard }));

    expect(screen.getByRole("heading", { name: "Maior intervalo" })).toBeInTheDocument();
    expect(screen.getByText("Matthew Vaughn")).toBeInTheDocument();
    expect(screen.getByText("13 anos")).toBeInTheDocument();
    expect(screen.getByText(/de 2002 a 2015/)).toBeInTheDocument();
    expect(screen.getByText("1 ano")).toBeInTheDocument();
    expect(screen.getByText(/de 1990 a 1991/)).toBeInTheDocument();
  });

  it("uses the English texts for the en locale", async () => {
    data.load = async () => intervals;
    const { dashboard } = getDictionary("en");
    render(await IntervalsContent({ lang: "en", texts: dashboard }));

    expect(screen.getByText("13 years")).toBeInTheDocument();
    expect(screen.getByText("1 year")).toBeInTheDocument();
    expect(screen.getByText(/from 2002 to 2015/)).toBeInTheDocument();
  });

  it("shows a message when the data cannot be loaded", async () => {
    data.load = failing(new AppError("down", 502));
    const { dashboard } = getDictionary("pt");
    render(await IntervalsContent({ lang: "pt", texts: dashboard }));

    const status = screen.getByRole("status", { name: dashboard.loading });
    expect(status).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith(
      dashboard.loadError.toast,
      expect.objectContaining({ id: "load-error", duration: Infinity }),
    );
  });
});
