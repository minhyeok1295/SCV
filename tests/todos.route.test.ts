import { describe, it, expect, vi, beforeEach } from "vitest";

// Hoisted so the vi.mock factory can reference it safely.
const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    todo: {
      findMany: vi.fn(),
      create: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      updateMany: vi.fn(),
    },
  },
}));

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));
vi.mock("@/lib/auth", () => ({ requireUser: vi.fn(async () => "user-1") }));

import { GET, POST } from "@/app/api/todos/route";
import { DELETE } from "@/app/api/todos/[id]/route";

beforeEach(() => {
  vi.clearAllMocks();
});

function jsonRequest(url: string, method: string, body?: unknown): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

describe("GET /api/todos", () => {
  it("returns the caller's todos scoped by ownership", async () => {
    prismaMock.todo.findMany.mockResolvedValue([]);

    const res = await GET(jsonRequest("http://t/api/todos", "GET"));

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ data: [], nextCursor: null });
    expect(prismaMock.todo.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ userId: "user-1", deletedAt: null }),
      }),
    );
  });
});

describe("POST /api/todos", () => {
  it("creates a todo and returns 201", async () => {
    prismaMock.todo.create.mockResolvedValue({ id: "t1", title: "Write tests" });

    const res = await POST(jsonRequest("http://t/api/todos", "POST", { title: "Write tests" }));

    expect(res.status).toBe(201);
    expect(prismaMock.todo.create).toHaveBeenCalledTimes(1);
  });

  it("returns 422 with field errors for an empty title and does not write", async () => {
    const res = await POST(jsonRequest("http://t/api/todos", "POST", { title: "" }));

    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.error.code).toBe("VALIDATION_ERROR");
    expect(body.error.fields.title).toBeDefined();
    expect(prismaMock.todo.create).not.toHaveBeenCalled();
  });
});

describe("DELETE /api/todos/:id", () => {
  it("soft-deletes an owned todo and returns 204", async () => {
    prismaMock.todo.updateMany.mockResolvedValue({ count: 1 });

    const res = await DELETE(jsonRequest("http://t/api/todos/t1", "DELETE"), {
      params: Promise.resolve({ id: "t1" }),
    });

    expect(res.status).toBe(204);
    expect(prismaMock.todo.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ id: "t1", userId: "user-1", deletedAt: null }),
        data: expect.objectContaining({ deletedAt: expect.any(Date) }),
      }),
    );
  });

  it("returns 404 when the todo is missing or not owned", async () => {
    prismaMock.todo.updateMany.mockResolvedValue({ count: 0 });

    const res = await DELETE(jsonRequest("http://t/api/todos/t1", "DELETE"), {
      params: Promise.resolve({ id: "t1" }),
    });

    expect(res.status).toBe(404);
  });
});
