import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { fetchJson } from "@/features/movies/http-client";
import { AppError } from "@/lib/app-error";

const schema = z.object({ value: z.number() });

function stubFetch(implementation: () => Promise<Response>) {
  vi.stubGlobal("fetch", vi.fn(implementation));
}

async function statusOf(promise: Promise<unknown>) {
  try {
    await promise;
    return undefined;
  } catch (error) {
    expect(error).toBeInstanceOf(AppError);
    return (error as AppError).status;
  }
}

describe("fetchJson", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns the parsed body when the response is valid", async () => {
    stubFetch(async () => Response.json({ value: 1, extra: "ignored" }));
    await expect(fetchJson("http://api/test", schema)).resolves.toEqual({ value: 1 });
  });

  it("sends a timeout signal with the request", async () => {
    stubFetch(async () => Response.json({ value: 1 }));
    await fetchJson("http://api/test", schema);
    const [, options] = vi.mocked(fetch).mock.calls[0];
    expect(options?.signal).toBeInstanceOf(AbortSignal);
  });

  it("fails with 502 when the API answers with an error status", async () => {
    stubFetch(async () => new Response("boom", { status: 500 }));
    expect(await statusOf(fetchJson("http://api/test", schema))).toBe(502);
  });

  it("fails with 502 when the body is not JSON", async () => {
    stubFetch(async () => new Response("<html>", { status: 200 }));
    expect(await statusOf(fetchJson("http://api/test", schema))).toBe(502);
  });

  it("fails with 502 when the body does not match the schema", async () => {
    stubFetch(async () => Response.json({ value: "text" }));
    expect(await statusOf(fetchJson("http://api/test", schema))).toBe(502);
  });

  it("fails with 502 when the network is down", async () => {
    stubFetch(async () => {
      throw new TypeError("fetch failed");
    });
    expect(await statusOf(fetchJson("http://api/test", schema))).toBe(502);
  });

  it("fails with 504 when the request times out", async () => {
    stubFetch(async () => {
      throw new DOMException("timed out", "TimeoutError");
    });
    expect(await statusOf(fetchJson("http://api/test", schema))).toBe(504);
  });
});
