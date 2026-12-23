import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { usePathname, useRouter } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageSwitcher } from "@/components/layout/language-switcher";

vi.mock("next/navigation", () => ({ usePathname: vi.fn(), useRouter: vi.fn() }));

const push = vi.fn();

function renderAt(pathname: string, lang: "pt" | "en" = "pt") {
  vi.mocked(usePathname).mockReturnValue(pathname);
  vi.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
  render(<LanguageSwitcher lang={lang} label="Idioma" />);
  return screen.getByRole("button", { name: `Idioma: ${lang === "pt" ? "Português" : "English"}` });
}

describe("LanguageSwitcher", () => {
  beforeEach(() => vi.mocked(usePathname).mockReset());

  it("starts closed, announcing the current language", () => {
    const button = renderAt("/pt");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("lists both languages when opened and marks the current one", async () => {
    const button = renderAt("/pt");
    await userEvent.click(button);

    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Português" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("link", { name: "English" })).not.toHaveAttribute("aria-current");
  });

  it("links to the same page in the other language", async () => {
    await userEvent.click(renderAt("/pt/movies"));
    expect(screen.getByRole("link", { name: "English" })).toHaveAttribute("href", "/en/movies");
    expect(screen.getByRole("link", { name: "Português" })).toHaveAttribute("href", "/pt/movies");
  });

  it("links from the locale root to the other locale root", async () => {
    await userEvent.click(renderAt("/en", "en"));
    expect(screen.getByRole("link", { name: "Português" })).toHaveAttribute("href", "/pt");
  });

  it("closes with Escape and returns the focus to the button", async () => {
    const button = renderAt("/pt");
    await userEvent.click(button);
    await userEvent.keyboard("{Escape}");

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });

  it("closes when the pointer goes down outside", async () => {
    await userEvent.click(renderAt("/pt"));
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("closes when the keyboard focus leaves the switcher", async () => {
    await userEvent.click(renderAt("/pt"));
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "English" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("closes after choosing a language", async () => {
    await userEvent.click(renderAt("/pt"));
    await userEvent.click(screen.getByRole("link", { name: "English" }));
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("keeps the query string when switching language", async () => {
    window.history.pushState({}, "", "/pt/movies?year=1986&winner=true");
    await userEvent.click(renderAt("/pt/movies"));
    await userEvent.click(screen.getByRole("link", { name: "English" }));

    expect(push).toHaveBeenCalledWith("/en/movies?year=1986&winner=true");
    window.history.pushState({}, "", "/");
  });
});
