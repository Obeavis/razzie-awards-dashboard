import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppNav } from "@/components/layout/app-nav";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));

const labels = { nav: "Principal", dashboard: "Dashboard", movies: "Filmes" };

function renderAt(pathname: string, lang: "pt" | "en" = "pt") {
  vi.mocked(usePathname).mockReturnValue(pathname);
  render(<AppNav lang={lang} labels={labels} />);
}

describe("AppNav", () => {
  beforeEach(() => vi.mocked(usePathname).mockReset());

  it("is a labelled navigation with a link per screen", () => {
    renderAt("/pt");
    const nav = screen.getByRole("navigation", { name: "Principal" });
    expect(nav).toContainElement(screen.getByRole("link", { name: "Dashboard" }));
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/pt");
    expect(screen.getByRole("link", { name: "Filmes" })).toHaveAttribute("href", "/pt/movies");
  });

  it("marks the dashboard as the current page on the locale root", () => {
    renderAt("/pt");
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Filmes" })).not.toHaveAttribute("aria-current");
  });

  it("marks the movies list as the current page, including with a sub path", () => {
    renderAt("/pt/movies");
    expect(screen.getByRole("link", { name: "Filmes" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current");
  });

  it("builds the links with the current locale", () => {
    renderAt("/en/movies", "en");
    expect(screen.getByRole("link", { name: "Filmes" })).toHaveAttribute("href", "/en/movies");
    expect(screen.getByRole("link", { name: "Filmes" })).toHaveAttribute("aria-current", "page");
  });
});
