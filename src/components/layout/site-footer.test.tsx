import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SiteFooter } from "@/components/layout/site-footer";

describe("SiteFooter", () => {
  it("is the page footer with the brand and the disclaimer", () => {
    render(<SiteFooter disclaimer="Projeto independente." />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveTextContent("RAZZIES");
    expect(footer).toHaveTextContent("Projeto independente.");
  });
});
