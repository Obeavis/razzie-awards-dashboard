import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { WinnersSearch } from "@/components/dashboard/winners-search";

vi.mock("next/navigation", () => ({ useRouter: vi.fn() }));

const push = vi.fn();
const texts = {
  label: "Ano",
  placeholder: "Ex.: 1986",
  submit: "Buscar",
  loading: "Carregando",
  loadError: { toast: "Não conseguimos carregar os dados agora.", retry: "Tentar novamente" },
};

function renderSearch() {
  render(
    <WinnersSearch action="/pt" texts={texts}>
      <p>resultado atual</p>
    </WinnersSearch>,
  );
}

describe("WinnersSearch", () => {
  beforeEach(() => {
    vi.mocked(useRouter).mockReturnValue({ push, refresh: vi.fn() } as unknown as ReturnType<typeof useRouter>);
  });

  afterEach(() => vi.restoreAllMocks());

  it("has a labelled year field, a submit button and shows the current result", () => {
    renderSearch();

    expect(screen.getByLabelText("Ano")).toHaveAttribute("name", "year");
    expect(screen.getByRole("button", { name: "Buscar" })).toHaveAttribute("type", "submit");
    expect(screen.getByText("resultado atual")).toBeInTheDocument();
  });

  it("navigates to the year in the URL without scrolling to the top", async () => {
    renderSearch();
    await userEvent.type(screen.getByLabelText("Ano"), "1986");
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }));

    expect(push).toHaveBeenCalledWith("/pt?year=1986", { scroll: false });
  });

  it("replaces the result with a skeleton while the search is pending", async () => {
    push.mockImplementation(() => new Promise(() => {}));
    renderSearch();
    await userEvent.type(screen.getByLabelText("Ano"), "1986");
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }));

    expect(screen.queryByText("resultado atual")).not.toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Buscar" })).toBeDisabled();
  });

  it("treats a search without connection like an API failure and does not navigate", async () => {
    vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    renderSearch();
    await userEvent.type(screen.getByLabelText("Ano"), "1986");
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }));

    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith(texts.loadError.toast, expect.objectContaining({ id: "load-error" }));
  });

  it("goes back to the result when the connection returns", async () => {
    vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    renderSearch();
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }));
    expect(screen.queryByText("resultado atual")).not.toBeInTheDocument();

    await act(async () => window.dispatchEvent(new Event("online")));

    expect(screen.getByText("resultado atual")).toBeInTheDocument();
  });
});
