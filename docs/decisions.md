# Architecture decisions

One-liner per decision. Add new entries at the bottom with a date.

| Date | Decision |
|---|---|
| 2026-04-25 | Web first (responsive); React Native mobile in a later phase. |
| 2026-04-25 | Backend = Node.js + NestJS + PostgreSQL + Prisma. |
| 2026-04-25 | Frontend = React + Vite + TypeScript + TanStack Query + Tailwind + shadcn-style UI. |
| 2026-04-25 | Multi-tenant; each firm is a tenant; row-level `firmId` scoping (enforced by convention via `TenantContext`, not Prisma middleware — yet). |
| 2026-04-25 | Truck owners / trucks / drivers are optional master data; `Challan.truckNo` is a required free-text field. No truck-owner login portal, ever. |
| 2026-04-25 | Client billing is configurable per client: `PER_CHALLAN` or `MONTHLY`; lump-sum payments auto-allocate against oldest unpaid. |
| 2026-04-25 | Challan image: manual entry in v1; OCR auto-fill in a later phase. |
| 2026-04-25 | Auth = email + password (JWT only). No Google OAuth in v1. |
| 2026-04-25 | Deployment = local-first via Docker Compose; cloud deploy is a later phase. |
| 2026-04-25 | File storage = local disk in dev; S3-compatible (MinIO local → R2/S3 later). |
| 2026-04-25 | Roles: `ADMIN` (platform), `TRANSPORT_OWNER` (firm), `TRANSPORT_EMPLOYEE` (firm staff). `ADMIN` schema-only in Phase 1; no HTTP signup path. |
| 2026-04-25 | JWT expiry = 7 days; secret from env (`JWT_SECRET`). bcrypt cost = 10. |
| 2026-04-25 | Resumability: every phase ends with a `STATUS.md` checkpoint and atomic git commits per logical step. |
