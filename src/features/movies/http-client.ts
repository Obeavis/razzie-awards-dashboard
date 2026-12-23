import "server-only";

import type { ZodType, output } from "zod";

import { AppError } from "@/lib/app-error";

const TIMEOUT_MS = 10_000;

export async function fetchJson<S extends ZodType>(url: string, schema: S): Promise<output<S>> {
  let response: Response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new AppError("Upstream API timed out", 504);
    }
    throw new AppError("Upstream API unreachable", 502);
  }

  if (!response.ok) {
    throw new AppError(`Upstream API responded with ${response.status}`, 502);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new AppError("Upstream API returned invalid JSON", 502);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new AppError("Upstream API returned an unexpected format", 502);
  }
  return parsed.data;
}
