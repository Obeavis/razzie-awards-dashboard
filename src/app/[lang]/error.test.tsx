import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useParams } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ErrorPage from "@/app/[lang]/error";

vi.mock("next/navigation", () => ({ useParams: vi.fn() }));
vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));

const boundaryError = new Error("boom");

describe("ErrorPage", () => {
  beforeEach(() => vi.mocked(useParams).mockReturnValue({ lang: "pt" }));

  it("explains the failure in Portuguese and offers a retry", async () => {
    const reset = vi.fn();
    render(<ErrorPage error={boundaryError} reset={reset} />);

    expect(screen.getByRole("heading", { level: 1, name: "Algo deu errado." })).toBeInTheDocument();
    expect(screen.getByText("Erro 500")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("uses the English texts for the en locale", () => {
    vi.mocked(useParams).mockReturnValue({ lang: "en" });
    render(<ErrorPage error={boundaryError} reset={vi.fn()} />);

    expect(screen.getByRole("heading", { level: 1, name: "Something went wrong." })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("falls back to the default locale for an unknown language", () => {
    vi.mocked(useParams).mockReturnValue({ lang: "xx" });
    render(<ErrorPage error={boundaryError} reset={vi.fn()} />);

    expect(screen.getByRole("heading", { level: 1, name: "Algo deu errado." })).toBeInTheDocument();
  });

  it("describes the illustration for screen readers", () => {
    render(<ErrorPage error={boundaryError} reset={vi.fn()} />);

    expect(screen.getByRole("img", { name: /framboesa triste/i })).toBeInTheDocument();
  });
});
