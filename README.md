# TMS — Transport Management System

Multi-tenant SaaS for transporter firms. See `docs/roadmap.md` for the full plan,
`STATUS.md` for what's done / next, and `CLAUDE.md` for conventions when working
in this repo with Claude Code.

## Stack

- API: NestJS 10, Prisma 5, PostgreSQL 16, JWT auth
- Web: React 18, Vite 5, TypeScript, TanStack Query, Tailwind, shadcn-style UI
- Shared: TypeScript DTOs/types in `packages/shared`
- Local infra: Docker Compose (Postgres + MinIO)

## Prerequisites

- Node 20+
- pnpm 9+
- Docker (for Postgres + MinIO)

## Setup

```bash
pnpm install
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

docker compose up -d
pnpm --filter @tms/api db:migrate
pnpm dev
```

- API → http://localhost:3000
- Web → http://localhost:5173
- MinIO console → http://localhost:9001 (minioadmin / minioadmin) — used in Phase 3

## Layout

```
apps/
  api/    NestJS backend
  web/    React + Vite frontend
packages/
  shared/ Shared TS types and DTOs
docs/     roadmap.md, decisions.md
```

## Useful commands

```bash
pnpm dev                                 # api + web in parallel
pnpm --filter @tms/api db:migrate        # apply migrations
pnpm --filter @tms/api db:reset          # drop + reapply migrations
pnpm --filter @tms/api test:e2e          # auth e2e smoke test (needs Postgres up)
pnpm lint
pnpm format
```
