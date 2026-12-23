import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Pagination } from "@/components/movies/pagination";
import { getDictionary } from "@/i18n/get-dictionary";

const go = vi.fn();
const scrollIfRequested = vi.fn();
vi.mock("@/components/movies/movies-browser", () => ({ useMoviesNavigation: () => ({ go, scrollIfRequested }) }));

const { pagination } = getDictionary("pt").movies;
const summary = { from: 31, to: 45, total: 206 };
const renderAt = (current: number) =>
  render(<Pagination current={current} total={14} texts={pagination} summary={summary} />);

describe("Pagination", () => {
  beforeEach(() => go.mockClear());

  it("uses buttons, marks the current page and shows the range summary", () => {
    renderAt(3);

    expect(screen.getByRole("navigation", { name: "Paginação" })).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Página 3" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Mostrando 31–45 de 206 filmes")).toBeInTheDocument();
  });

  it("asks the browser to scroll to the list once the new page is on screen", () => {
    renderAt(3);

    expect(scrollIfRequested).toHaveBeenCalledTimes(1);
  });

  it("goes to the chosen page and asks to scroll to the results", async () => {
    renderAt(3);
    await userEvent.click(screen.getByRole("button", { name: "Página 5" }));

    expect(go).toHaveBeenCalledWith({ page: "5" }, true);
  });

  it("goes to the previous and next pages", async () => {
    renderAt(3);
    await userEvent.click(screen.getByRole("button", { name: "Anterior" }));
    await userEvent.click(screen.getByRole("button", { name: "Próxima" }));

    expect(go).toHaveBeenNthCalledWith(1, { page: "2" }, true);
    expect(go).toHaveBeenNthCalledWith(2, { page: "4" }, true);
  });

  it("clears the page param when going back to the first page", async () => {
    renderAt(2);
    await userEvent.click(screen.getByRole("button", { name: "Anterior" }));

    expect(go).toHaveBeenCalledWith({ page: "" }, true);
  });

  it("after the last page, offers the last existing page as the previous one and hides the summary", async () => {
    render(<Pagination current={99} total={14} texts={pagination} />);
    await userEvent.click(screen.getByRole("button", { name: "Anterior" }));

    expect(go).toHaveBeenCalledWith({ page: "14" }, true);
    expect(screen.queryByText(/Mostrando/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Próxima" })).toBeDisabled();
  });

  it("disables previous on the first page, next on the last and the current page", () => {
    const { unmount } = renderAt(1);
    expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Página 1" })).toBeDisabled();
    unmount();

    renderAt(14);
    expect(screen.getByRole("button", { name: "Próxima" })).toBeDisabled();
  });
});
