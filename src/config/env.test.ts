import { afterEach, describe, expect, it, vi } from "vitest";

import { getApiBaseUrl } from "@/config/env";

describe("getApiBaseUrl", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("falls back to the public challenge API when the variable is not set", () => {
    vi.stubEnv("API_BASE_URL", undefined);
    expect(getApiBaseUrl()).toBe("https://challenge.outsera.tech/api/movies");
  });

  it("uses the configured URL without the trailing slash", () => {
    vi.stubEnv("API_BASE_URL", "http://localhost:4000/api/movies/");
    expect(getApiBaseUrl()).toBe("http://localhost:4000/api/movies");
  });

  it("rejects a value that is not a URL", () => {
    vi.stubEnv("API_BASE_URL", "not-a-url");
    expect(() => getApiBaseUrl()).toThrow();
  });
});
