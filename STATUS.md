# STATUS

> Resumability checkpoint. Future Claude Code sessions: read this file first,
> then `docs/roadmap.md` for the full plan.

**Last updated:** 2026-04-25
**Current phase:** Phase 1 complete
**Next phase:** Phase 2 — Master data (Clients, Truck Owners, Trucks, Drivers)

## Done

- **Phase 0 — Repo & tooling.** pnpm workspace monorepo (`apps/api`, `apps/web`,
  `packages/shared`), TS strict, ESLint + Prettier, `docker-compose.yml` with
  Postgres + MinIO, root README.
- **Phase 1 — Auth & multi-tenancy foundation.**
  - Prisma schema: `Firm`, `User`, `Role` enum + initial migration scaffold.
  - NestJS: `AuthModule` (`POST /auth/signup` creates Firm + owner User in a
    transaction; `POST /auth/login` returns JWT), `JwtStrategy`, `JwtAuthGuard`,
    `RolesGuard`, request-scoped `TenantContext`, stub `GET /me` proving
    end-to-end auth + tenant scoping.
  - Web: `/signup`, `/login`, protected `/dashboard` calling `/me`. Tailwind +
    shadcn-style primitives, TanStack Query, axios JWT interceptor.
  - `packages/shared`: `Role` enum, `SignupDto`, `LoginDto`, `AuthResponse`,
    `MeResponse`, `UserDto`, `FirmDto` consumed by both api and web.
  - Auth e2e smoke test (`apps/api/test/auth.e2e-spec.ts`).

## Next up — Phase 2 (Master Data)

Add Prisma models + CRUD APIs (NestJS) + React pages for:

- `Client` (billing party — has `billingMode: PER_CHALLAN | MONTHLY`,
  `openingBalance`, `gstin`, `gstLiability`)
- `Party` (consignor/consignee book — used as autocomplete on challan)
- `TruckOwner`
- `Truck` (with optional `ownerId`)
- `Driver`

All tables get `firmId` and are scoped by `TenantContext.firmId` in every
service method (see `CLAUDE.md` for the rule). DTOs go in `packages/shared`,
class-validator decorators stay in `apps/api/src/<module>/dto/`.

Web: list / create / edit / delete pages per resource using TanStack Query
mutations. `TRANSPORT_EMPLOYEE` role gets read-only views (use `RolesGuard` +
`@Roles(Role.TRANSPORT_OWNER)` on write endpoints).

## Open decisions

None blocking Phase 2. Phase 3 (challan lifecycle) decisions about MinIO bucket
naming and signed-URL strategy can wait until that phase starts.

## Resume protocol

1. Read this file.
2. Read `docs/roadmap.md` for context on the phase you're entering.
3. Read `CLAUDE.md` for conventions (especially the tenant scoping rule).
4. Update this file at the end of every session: what shipped, what's next,
   any open decisions.
