import { render, screen, within } from "@testing-library/react";
import { toast } from "sonner";
import { describe, expect, it, vi } from "vitest";

import { StudiosTable } from "@/components/dashboard/studios-panel";
import { getDictionary } from "@/i18n/get-dictionary";
import { AppError } from "@/lib/app-error";
import { failing } from "@/test-utils/failing";

const data = vi.hoisted(() => ({ load: async (): Promise<unknown> => [] }));
vi.mock("@/features/movies/dashboard-data", () => ({ getTopStudios: () => data.load() }));

const { dashboard } = getDictionary("pt");

describe("StudiosTable", () => {
  it("lists the studios in the order they are given", async () => {
    data.load = async () => [
      { name: "Columbia Pictures", winCount: 7 },
      { name: "Paramount Pictures", winCount: 6 },
    ];
    render(await StudiosTable({ texts: dashboard }));

    const rows = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(rows.map((row) => row.textContent)).toEqual(["Columbia Pictures7", "Paramount Pictures6"]);
  });

  it("shows a message when the data cannot be loaded", async () => {
    data.load = failing(new AppError("timeout", 504));
    render(await StudiosTable({ texts: dashboard }));

    const status = screen.getByRole("status", { name: dashboard.loading });
    expect(status).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith(
      dashboard.loadError.toast,
      expect.objectContaining({ id: "load-error", duration: Infinity }),
    );
  });
});
