import { render, screen } from "@testing-library/react";
import { useParams } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

import NotFound from "@/app/[lang]/not-found";

vi.mock("next/navigation", () => ({ useParams: vi.fn() }));
vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));

describe("NotFound", () => {
  beforeEach(() => vi.mocked(useParams).mockReturnValue({ lang: "pt" }));

  it("says the page does not exist, in Portuguese, and links back to the dashboard", () => {
    render(<NotFound />);

    expect(screen.getByRole("heading", { level: 1, name: "Página não encontrada." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", "/pt");
  });

  it("uses the English texts and links for the en locale", () => {
    vi.mocked(useParams).mockReturnValue({ lang: "en" });
    render(<NotFound />);

    expect(screen.getByRole("heading", { level: 1, name: "Page not found." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/en");
  });

  it("falls back to the default locale for an unknown language", () => {
    vi.mocked(useParams).mockReturnValue({ lang: "xx" });
    render(<NotFound />);

    expect(screen.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", "/pt");
  });

  it("describes the illustration for screen readers", () => {
    render(<NotFound />);

    expect(screen.getByRole("img", { name: /claquete com o número 404/i })).toBeInTheDocument();
  });
});
