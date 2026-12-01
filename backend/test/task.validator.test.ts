import { describe, expect, it } from "vitest";
import { taskQuerySchema } from "../src/validators/task.validator.js";

describe("task query schema", () => {
  it("accepts a due-before date alongside supported filters", () => {
    const result = taskQuerySchema.safeParse({
      dueBefore: "2026-12-01",
      status: "TODO",
      priority: "HIGH",
      search: "meeting",
      page: "1",
      limit: "10",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toMatchObject({
        dueBefore: "2026-12-01",
        status: "TODO",
        priority: "HIGH",
        search: "meeting",
        page: 1,
        limit: 10,
      });
    }
  });
});
