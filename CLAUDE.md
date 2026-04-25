# CLAUDE.md — Conventions for Claude Code sessions in this repo

> Read this file at the start of every session, alongside `STATUS.md`.

## Resume protocol

1. Read `STATUS.md` first — it tells you what phase you're in and what's next.
2. Read `docs/roadmap.md` for the full multi-phase plan.
3. Read `docs/decisions.md` for locked-in architecture decisions.
4. Update `STATUS.md` at the end of every session.

## Hard rules

### 1. Tenant scoping (CRITICAL)

Every Prisma query on a tenant-scoped table MUST filter by `firmId` from
`TenantContext`. There is no exception for "internal" calls.

```ts
// GOOD
this.prisma.client.findMany({ where: { firmId: this.tenant.firmId } });

// BAD — leaks across tenants
this.prisma.client.findMany();
```

Inject `TenantContext` (request-scoped) into every service that touches
tenant tables. The `JwtAuthGuard` populates it from the JWT before the
handler runs. If you find yourself wanting to skip this, stop and ask the
user — there is no legitimate reason.

The only tables that are NOT tenant-scoped are `Firm` itself (for
platform-admin views) and `User` (where `firmId` is a column, not a filter
target — a user belongs to at most one firm).

### 2. Role enforcement

Use `@UseGuards(JwtAuthGuard, RolesGuard)` + `@Roles(Role.TRANSPORT_OWNER)`
for endpoints restricted to firm owners (most write paths). Default reads
are accessible to both `TRANSPORT_OWNER` and `TRANSPORT_EMPLOYEE`. The
permissions matrix lives in `docs/roadmap.md`.

### 3. Shared DTOs

Plain interfaces and enums go in `packages/shared/src/index.ts`.
class-validator decorators belong in `apps/api/src/<module>/dto/`. Keep the
web bundle free of validation deps.

### 4. Migrations

Every Prisma schema change ships with a migration generated via
`pnpm --filter @tms/api db:migrate`. Don't edit migration SQL by hand
unless rewriting a migration the user asked you to.

### 5. Commits

Commit per logical step, not per session. `git log` is a recovery aid for
the next session. Conventional commit style (`feat:`, `fix:`, `chore:`,
`docs:`).

## Layout

```
apps/api/src/
  auth/        AuthModule, guards, TenantContext
  prisma/      PrismaService, PrismaModule (global)
  users/       GET /me — pattern for tenant-scoped controllers
  <future>/    one folder per domain module (clients, parties, trucks,
               truck-owners, drivers, challans, ...)

apps/web/src/
  pages/       one file per route
  components/  ProtectedRoute, ui/* (shadcn-style)
  lib/         api.ts (axios), auth.tsx (context), storage.ts, utils.ts

packages/shared/src/index.ts   types + enums shared by api and web
```

When adding a new module to the api: copy the `users/` shape (controller +
module), import `JwtAuthGuard` + `TenantContext` from `auth/`, add it to
`AppModule`'s `imports`.

## Things to avoid

- Generating new docs files unless the user asks.
- Adding tests beyond what the phase calls for. Phase 2 will introduce a
  testing pattern.
- Touching files outside the current phase's scope (see `STATUS.md`).
- Running destructive commands (`db:reset`, `git reset --hard`, force pushes)
  without explicit user instruction.
