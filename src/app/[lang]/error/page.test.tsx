import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ErrorPreviewPage, { generateMetadata } from "@/app/[lang]/error/page";

vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));

const params = (lang: string) => ({ params: Promise.resolve({ lang }) }) as never;

describe("ErrorPreviewPage", () => {
  it("shows the error screen in the page language with a link back to the dashboard", async () => {
    render(await ErrorPreviewPage(params("en")));

    expect(screen.getByRole("heading", { level: 1, name: "Something went wrong." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Try again" })).toHaveAttribute("href", "/en");
  });

  it("is kept out of search engines and has its own title", async () => {
    expect(await generateMetadata(params("pt"))).toMatchObject({
      title: "Algo deu errado.",
      robots: { index: false },
    });
  });
});
