import { render, screen } from "@testing-library/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LoadFailure } from "@/components/dashboard/load-failure";

vi.mock("next/navigation", () => ({ useRouter: vi.fn() }));

const refresh = vi.fn();
const props = {
  rows: 3,
  texts: { loading: "Carregando", loadError: { toast: "Falha geral", retry: "Tentar novamente" } },
};

function toastAction() {
  const [, config] = vi.mocked(toast.error).mock.calls[0] ?? [];
  return (config as unknown as { action: { onClick: (event: unknown) => void } }).action;
}

describe("LoadFailure", () => {
  beforeEach(() => {
    vi.mocked(useRouter).mockReturnValue({ refresh } as unknown as ReturnType<typeof useRouter>);
  });

  afterEach(() => vi.restoreAllMocks());

  it("keeps showing the loading skeleton instead of an inline message", () => {
    render(<LoadFailure {...props} />);

    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("opens the error toast with the failure message", () => {
    render(<LoadFailure {...props} />);

    expect(toast.error).toHaveBeenCalledWith("Falha geral", expect.objectContaining({ id: "load-error" }));
  });

  it("refreshes the data from the toast action", () => {
    render(<LoadFailure {...props} />);
    toastAction().onClick({});

    expect(refresh).toHaveBeenCalledTimes(1);
  });

});
