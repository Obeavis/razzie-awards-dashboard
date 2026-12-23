import { describe, expect, it } from "vitest";
import { z } from "zod";

import { AppError } from "@/lib/app-error";
import { parseInput } from "@/lib/parse-input";

const schema = z.object({
  name: z.string().min(2, "Name is too short"),
  age: z.number().min(18, "Must be an adult"),
});

describe("parseInput", () => {
  it("returns the parsed data when the input is valid", () => {
    expect(parseInput(schema, { name: "Ana", age: 30 })).toEqual({ name: "Ana", age: 30 });
  });

  it("throws a 422 AppError with one message per field", () => {
    try {
      parseInput(schema, { name: "A", age: 10 });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect((error as AppError).status).toBe(422);
      expect((error as AppError).fields).toEqual({
        name: "Name is too short",
        age: "Must be an adult",
      });
    }
  });

  it("uses the _ key for errors that do not belong to a field", () => {
    try {
      parseInput(schema, "not an object");
      expect.unreachable();
    } catch (error) {
      expect((error as AppError).fields).toHaveProperty("_");
    }
  });
});
