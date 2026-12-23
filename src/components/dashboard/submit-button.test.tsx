import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SubmitButton } from "@/components/dashboard/submit-button";

describe("SubmitButton", () => {
  it("is an enabled submit button with its label when idle", () => {
    render(<SubmitButton pending={false}>Buscar</SubmitButton>);

    const button = screen.getByRole("button", { name: "Buscar" });
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("aria-busy", "false");
  });

  it("is disabled and busy while pending, keeping the label", () => {
    render(<SubmitButton pending>Buscar</SubmitButton>);

    const button = screen.getByRole("button", { name: "Buscar" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });
});
