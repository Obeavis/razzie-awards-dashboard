import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MoviesBrowser, useMoviesNavigation } from "@/components/movies/movies-browser";
import { ResultAnnouncement } from "@/components/movies/result-announcement";
import { getDictionary } from "@/i18n/get-dictionary";

vi.mock("next/navigation", () => ({ useRouter: vi.fn() }));

const push = vi.fn();
let release = () => {};
const holdNavigation = () => push.mockImplementation(() => new Promise<void>((resolve) => (release = resolve)));
const { movies, dashboard } = getDictionary("pt");
const texts = { loading: movies.loading, loadError: dashboard.loadError, filters: movies.filters };

function NextPage() {
  const { go, scrollIfRequested } = useMoviesNavigation();
  useEffect(scrollIfRequested, [scrollIfRequested]);
  return (
    <button type="button" onClick={() => go({ page: "2" }, true)}>
      Próxima
    </button>
  );
}

function browser(params: Record<string, string>) {
  return (
    <Suspense fallback={null}>
      <MoviesBrowser action="/pt/movies" searchParams={Promise.resolve(params)} texts={texts}>
        <p>resultado atual</p>
        <ResultAnnouncement text="Mostrando 1–15 de 206 filmes" />
        <NextPage />
      </MoviesBrowser>
    </Suspense>
  );
}

async function renderBrowser(params: Record<string, string> = {}) {
  let view!: ReturnType<typeof render>;
  await act(async () => {
    view = render(browser(params));
  });
  return view;
}

describe("MoviesBrowser", () => {
  beforeEach(() => {
    push.mockReset();
    window.HTMLElement.prototype.scrollIntoView = vi.fn();
    vi.mocked(useRouter).mockReturnValue({ push, refresh: vi.fn() } as unknown as ReturnType<typeof useRouter>);
  });

  afterEach(() => vi.restoreAllMocks());

  it("fills the filters from the URL and shows the current result", async () => {
    await renderBrowser({ year: "1986", winner: "true", size: "30" });

    expect(screen.getByLabelText("Ano")).toHaveValue("1986");
    expect(screen.getByLabelText("Vencedor")).toHaveValue("true");
    expect(screen.getByLabelText("Itens por página")).toHaveValue("30");
    expect(screen.getByText("resultado atual")).toBeInTheDocument();
  });

  it("offers the supported page sizes", async () => {
    await renderBrowser();

    const options = screen.getAllByRole("option").map((option) => option.textContent);
    expect(options).toEqual(expect.arrayContaining(["10", "15", "30", "50", "100"]));
  });

  it("puts the filters in the URL, goes back to page 1 and keeps the scroll", async () => {
    await renderBrowser({ page: "4" });
    await userEvent.type(screen.getByLabelText("Ano"), "1986");
    await userEvent.selectOptions(screen.getByLabelText("Vencedor"), "true");
    await userEvent.click(screen.getByRole("button", { name: "Filtrar" }));

    expect(push).toHaveBeenCalledWith("/pt/movies?year=1986&winner=true", { scroll: false });
  });

  it("keeps the default page size out of the URL", async () => {
    await renderBrowser();
    await userEvent.click(screen.getByRole("button", { name: "Filtrar" }));

    expect(push).toHaveBeenCalledWith("/pt/movies", { scroll: false });
  });

  it("announces the result in a status region that outlives the result itself", async () => {
    holdNavigation();
    await renderBrowser();
    const region = screen.getByText("Mostrando 1–15 de 206 filmes");
    expect(region).toHaveAttribute("role", "status");

    await userEvent.click(screen.getByRole("button", { name: "Filtrar" }));
    expect(region).toBeEmptyDOMElement();
    await act(async () => release());
  });

  it("replaces the result with a skeleton while the new one loads", async () => {
    holdNavigation();
    await renderBrowser();
    await userEvent.click(screen.getByRole("button", { name: "Filtrar" }));

    expect(screen.queryByText("resultado atual")).not.toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Carregando filmes" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Filtrar" })).toBeDisabled();
    await act(async () => release());
  });

  it("shows the filter button as loading only for filter submits, not for page changes", async () => {
    holdNavigation();
    await renderBrowser();
    await userEvent.click(screen.getByRole("button", { name: "Próxima" }));

    expect(screen.getByRole("status", { name: "Carregando filmes" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Filtrar" })).not.toBeDisabled();
    expect(screen.getByRole("button", { name: "Filtrar" })).toHaveAttribute("aria-busy", "false");
    await act(async () => release());
  });

  it("scrolls to the top of the list after changing page", async () => {
    holdNavigation();
    await renderBrowser();
    await userEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(window.HTMLElement.prototype.scrollIntoView).not.toHaveBeenCalled();

    await act(async () => release());

    await waitFor(() => expect(window.HTMLElement.prototype.scrollIntoView).toHaveBeenCalledTimes(1));
  });

  it("does not scroll after filtering", async () => {
    await renderBrowser();
    await userEvent.click(screen.getByRole("button", { name: "Filtrar" }));

    expect(push).toHaveBeenCalledTimes(1);
    expect(window.HTMLElement.prototype.scrollIntoView).not.toHaveBeenCalled();
  });

  it("updates the filter fields when the URL changes, for example after going Back", async () => {
    const view = await renderBrowser({ winner: "true", year: "1986" });
    expect(screen.getByLabelText("Vencedor")).toHaveValue("true");

    await act(async () => view.rerender(browser({})));

    expect(screen.getByLabelText("Vencedor")).toHaveValue("");
    expect(screen.getByLabelText("Ano")).toHaveValue("");
  });
});
