import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ApiError, errorResponse, readJson } from "@/lib/api";
import { updateTodoSchema } from "@/lib/schemas/todo";

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/todos/:id — a non-owned or soft-deleted id is indistinguishable from missing.
export async function GET(_req: Request, { params }: RouteContext) {
  try {
    const userId = await requireUser();
    const { id } = await params;

    const todo = await prisma.todo.findFirst({ where: { id, userId, deletedAt: null } });
    if (!todo) throw new ApiError(404, "NOT_FOUND", "Todo not found");

    return Response.json(todo);
  } catch (err) {
    return errorResponse(err);
  }
}

// PATCH /api/todos/:id — partial update, scoped to the owner.
export async function PATCH(req: Request, { params }: RouteContext) {
  try {
    const userId = await requireUser();
    const { id } = await params;
    const input = updateTodoSchema.parse(await readJson(req));

    const data: Prisma.TodoUpdateInput = {};
    if (input.title !== undefined) data.title = input.title;
    if (input.description !== undefined) data.description = input.description;
    if (input.priority !== undefined) data.priority = input.priority;
    if (input.dueAt !== undefined) data.dueAt = input.dueAt ? new Date(input.dueAt) : null;
    if (input.completedAt !== undefined) {
      data.completedAt = input.completedAt ? new Date(input.completedAt) : null;
    }

    const { count } = await prisma.todo.updateMany({
      where: { id, userId, deletedAt: null },
      data,
    });
    if (count === 0) throw new ApiError(404, "NOT_FOUND", "Todo not found");

    const todo = await prisma.todo.findUnique({ where: { id } });
    return Response.json(todo);
  } catch (err) {
    return errorResponse(err);
  }
}

// DELETE /api/todos/:id — soft delete (sets deleted_at). Idempotent: already-gone -> 404.
export async function DELETE(_req: Request, { params }: RouteContext) {
  try {
    const userId = await requireUser();
    const { id } = await params;

    const { count } = await prisma.todo.updateMany({
      where: { id, userId, deletedAt: null },
      data: { deletedAt: new Date() },
    });
    if (count === 0) throw new ApiError(404, "NOT_FOUND", "Todo not found");

    return new Response(null, { status: 204 });
  } catch (err) {
    return errorResponse(err);
  }
}
