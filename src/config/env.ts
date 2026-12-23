import { z } from "zod";

const envSchema = z.object({
  API_BASE_URL: z.url().default("https://challenge.outsera.tech/api/movies"),
});

export function getApiBaseUrl(): string {
  return envSchema.parse(process.env).API_BASE_URL.replace(/\/$/, "");
}
