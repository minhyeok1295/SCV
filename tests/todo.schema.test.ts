import { describe, it, expect } from "vitest";
import {
  createTodoSchema,
  updateTodoSchema,
  listTodosQuerySchema,
} from "@/lib/schemas/todo";

describe("createTodoSchema", () => {
  it("defaults priority to medium for a minimal valid todo", () => {
    expect(createTodoSchema.parse({ title: "Buy milk" }).priority).toBe("medium");
  });

  it("trims the title", () => {
    expect(createTodoSchema.parse({ title: "  hi  " }).title).toBe("hi");
  });

  it("rejects an empty/whitespace title", () => {
    expect(createTodoSchema.safeParse({ title: "   " }).success).toBe(false);
  });

  it("rejects a title longer than 200 chars", () => {
    expect(createTodoSchema.safeParse({ title: "a".repeat(201) }).success).toBe(false);
  });

  it("rejects an invalid dueAt", () => {
    expect(createTodoSchema.safeParse({ title: "x", dueAt: "not-a-date" }).success).toBe(false);
  });

  it("rejects an unknown priority", () => {
    expect(createTodoSchema.safeParse({ title: "x", priority: "urgent" }).success).toBe(false);
  });
});

describe("updateTodoSchema", () => {
  it("allows a partial update (reopen via completedAt: null)", () => {
    expect(updateTodoSchema.parse({ completedAt: null })).toEqual({ completedAt: null });
  });

  it("rejects an empty update body", () => {
    expect(updateTodoSchema.safeParse({}).success).toBe(false);
  });
});

describe("listTodosQuerySchema", () => {
  it("applies defaults when no query is provided", () => {
    expect(listTodosQuerySchema.parse({})).toMatchObject({
      status: "all",
      sort: "createdAt",
      limit: 20,
    });
  });

  it("coerces limit and rejects out-of-range values", () => {
    expect(listTodosQuerySchema.parse({ limit: "50" }).limit).toBe(50);
    expect(listTodosQuerySchema.safeParse({ limit: "500" }).success).toBe(false);
  });
});
