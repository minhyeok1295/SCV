# SCV — My Command Center

Personal productivity dashboard. This slice implements the **Todo module** only
(auth, notes, links, schedule, and the dashboard come later).

## Stack

Next.js (App Router) · TypeScript · Prisma (PostgreSQL) · Zod · TanStack Query · React Hook Form · Tailwind.

## Getting started

```bash
npm install
cp .env.example .env          # point DATABASE_URL at a local Postgres
npm run db:migrate            # create the users + todos tables
npm run dev                   # http://localhost:3000/tasks
```

Auth is stubbed for this slice: `requireUser()` reads the `scv_session` cookie
as the user id. Seed a user and set that cookie to exercise the UI end to end.
The real Auth module will replace `src/lib/auth.ts` with a verified session.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Run the app |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Run the Vitest suite |
| `npm run db:migrate` | Apply Prisma migrations |

## Todo module map

- **API**: `src/app/api/todos/route.ts` (list/create), `src/app/api/todos/[id]/route.ts` (read/update/delete, soft delete)
- **Validation**: `src/lib/schemas/todo.ts` (shared by client + server)
- **Data/auth helpers**: `src/lib/prisma.ts`, `src/lib/auth.ts`, `src/lib/api.ts`
- **Hooks**: `src/hooks/useTodos.ts` (query + mutations, optimistic toggle)
- **UI**: `src/components/tasks/*`, with loading/empty/error states in `src/components/ui/*`
- **Page**: `src/app/tasks/page.tsx`
- **Tests**: `tests/todo.schema.test.ts`, `tests/todos.route.test.ts`
