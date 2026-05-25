import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { errorResponse, readJson } from "@/lib/api";
import { createTodoSchema, listTodosQuerySchema } from "@/lib/schemas/todo";

// GET /api/todos — list the caller's todos with status filter, sort, pagination.
export async function GET(req: Request) {
  try {
    const userId = await requireUser();
    const url = new URL(req.url);
    const { status, sort, limit, cursor } = listTodosQuerySchema.parse(
      Object.fromEntries(url.searchParams),
    );

    const where: Prisma.TodoWhereInput = {
      userId,
      deletedAt: null,
      ...(status === "open" ? { completedAt: null } : {}),
      ...(status === "done" ? { completedAt: { not: null } } : {}),
    };

    const orderBy: Prisma.TodoOrderByWithRelationInput[] =
      sort === "priority"
        ? [{ priority: "desc" }, { createdAt: "desc" }]
        : sort === "dueAt"
          ? [{ dueAt: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }]
          : [{ createdAt: "desc" }];

    const rows = await prisma.todo.findMany({
      where,
      orderBy,
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = rows.length > limit;
    const data = hasMore ? rows.slice(0, limit) : rows;

    return Response.json({
      data,
      nextCursor: hasMore ? data[data.length - 1]!.id : null,
    });
  } catch (err) {
    return errorResponse(err);
  }
}

// POST /api/todos — create a todo owned by the caller.
export async function POST(req: Request) {
  try {
    const userId = await requireUser();
    const input = createTodoSchema.parse(await readJson(req));

    const todo = await prisma.todo.create({
      data: {
        userId,
        title: input.title,
        description: input.description ?? null,
        priority: input.priority,
        dueAt: input.dueAt ? new Date(input.dueAt) : null,
      },
    });

    return Response.json(todo, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
