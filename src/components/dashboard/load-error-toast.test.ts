import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

const options = { message: "Falhou", retryLabel: "Tentar novamente", onRetry: vi.fn() };

type Config = { id: string; action: { onClick: (event: unknown) => void } };

const load = async () => import("@/components/dashboard/load-error-toast");
const lastConfig = () => vi.mocked(toast.error).mock.calls.at(-1)?.[1] as unknown as Config;

describe("load error toast", () => {
  beforeEach(() => vi.resetModules());

  it("opens an error toast that does not close by itself", async () => {
    const { showLoadError } = await load();
    showLoadError(options);

    expect(toast.error).toHaveBeenCalledWith(
      "Falhou",
      expect.objectContaining({ id: "load-error", duration: Infinity }),
    );
  });

  it("calls onRetry from the toast action", async () => {
    const { showLoadError } = await load();
    showLoadError(options);
    lastConfig().action.onClick({});

    expect(options.onRetry).toHaveBeenCalledTimes(1);
  });

  it("reuses the id while the toast is open, so repeated calls do not add another", async () => {
    const { showLoadError } = await load();
    showLoadError(options);
    showLoadError(options);

    const ids = vi.mocked(toast.error).mock.calls.map(([, config]) => (config as { id: string }).id);
    expect(ids).toEqual(["load-error", "load-error"]);
  });

  it("uses a new id after the action closes the toast, once for all panels", async () => {
    const { showLoadError } = await load();
    showLoadError(options);
    lastConfig().action.onClick({});
    showLoadError(options);
    showLoadError(options);

    const ids = vi.mocked(toast.error).mock.calls.map(([, config]) => (config as { id: string }).id);
    expect(ids).toEqual(["load-error", "load-error-1", "load-error-1"]);
  });

  it("dismisses the toast only after the last failing panel is gone", async () => {
    const { trackLoadFailure } = await load();
    vi.useFakeTimers();
    const first = trackLoadFailure();
    const second = trackLoadFailure();

    first();
    vi.runAllTimers();
    expect(toast.dismiss).not.toHaveBeenCalled();

    second();
    vi.runAllTimers();
    expect(toast.dismiss).toHaveBeenCalledWith("load-error");
    vi.useRealTimers();
  });

  it("keeps the toast when a failing panel is replaced by another one right away", async () => {
    const { trackLoadFailure } = await load();
    vi.useFakeTimers();
    const old = trackLoadFailure();
    old();
    const replacement = trackLoadFailure();
    vi.runAllTimers();

    expect(toast.dismiss).not.toHaveBeenCalled();
    replacement();
    vi.useRealTimers();
  });
});
