import { describe, expect, it } from "vitest";

import { AppError } from "@/lib/app-error";
import { settle } from "@/lib/settle";

describe("settle", () => {
  it("returns the data when the promise resolves", async () => {
    expect(await settle(Promise.resolve(42))).toEqual({ ok: true, data: 42 });
  });

  it("returns the error instead of throwing it", async () => {
    const error = new AppError("Upstream failed", 502);
    expect(await settle(Promise.reject(error))).toEqual({ ok: false, error });
  });
});
