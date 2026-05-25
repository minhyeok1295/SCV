# SCV — My Command Center

Personal productivity dashboard. This slice implements **email/password auth**
and the **Todo module** (notes, links, schedule, and the dashboard come later).

## Stack

Next.js (App Router) · TypeScript · Prisma (PostgreSQL) · Zod · TanStack Query · React Hook Form · Tailwind.

## Getting started

```bash
npm install
cp .env.example .env          # point DATABASE_URL at a local Postgres
                              # and set SESSION_SECRET (openssl rand -hex 32)
npm run db:migrate            # create the users + todos tables
npm run dev                   # http://localhost:1234  → redirects to /login
```

Open the app and you'll land on **/login**. Click **Create one** to register an
account (email + password, 8+ chars), which signs you in and drops you at
**/tasks**. From then on the session persists; **Sign out** clears it.

## Auth

- **Sessions**: the `scv_session` cookie holds a signed, self-expiring token
  (HMAC-SHA256), not a raw user id — see `src/lib/session.ts`. Set `SESSION_SECRET`.
- **Passwords**: hashed with scrypt + per-password salt (`src/lib/password.ts`),
  using Node's built-in `crypto` (no extra dependencies).
- **Gating**: `src/middleware.ts` redirects unauthenticated page visits to
  `/login` (cheap cookie-presence check); `requireUser()` / `getCurrentUser()`
  in `src/lib/auth.ts` do the authoritative signature verification server-side.
- **Endpoints**: `src/app/api/auth/{login,register,logout}/route.ts`.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Run the app |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Run the Vitest suite |
| `npm run db:migrate` | Apply Prisma migrations |

## Auth module map

- **API**: `src/app/api/auth/{login,register,logout}/route.ts`
- **Session/password**: `src/lib/session.ts`, `src/lib/password.ts`, `src/lib/auth.ts`
- **Validation**: `src/lib/schemas/auth.ts` (shared by client + server)
- **UI**: `src/components/auth/*` (login/register forms, sign-out button)
- **Pages**: `src/app/login/page.tsx`, `src/app/register/page.tsx`, `src/app/page.tsx` (root redirect)
- **Gate**: `src/middleware.ts`
- **Tests**: `tests/auth.test.ts`

## Todo module map

- **API**: `src/app/api/todos/route.ts` (list/create), `src/app/api/todos/[id]/route.ts` (read/update/delete, soft delete)
- **Validation**: `src/lib/schemas/todo.ts` (shared by client + server)
- **Data helpers**: `src/lib/prisma.ts`, `src/lib/api.ts`
- **Hooks**: `src/hooks/useTodos.ts` (query + mutations, optimistic toggle)
- **UI**: `src/components/tasks/*`, with loading/empty/error states in `src/components/ui/*`
- **Page**: `src/app/tasks/page.tsx` (guarded; redirects to `/login` when signed out)
- **Tests**: `tests/todo.schema.test.ts`, `tests/todos.route.test.ts`
