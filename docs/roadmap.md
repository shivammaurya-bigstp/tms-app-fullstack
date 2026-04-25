# TMS — Roadmap

Greenfield multi-tenant SaaS for transporter firms. Today the workflow is
manual: paper challan at loading → photo on phone → manual update on delivery
→ manual ledger of who owes what to whom. Goal: digitize this end-to-end as a
web app, with multi-tenant signup so other firms can use it later.

This roadmap is the canonical multi-session plan. Each phase ends with a
`STATUS.md` checkpoint so a fresh Claude Code session can resume without
reloading full context.

## Decisions

See `decisions.md`. Highlights:

- NestJS + Prisma + Postgres backend; React + Vite frontend; pnpm monorepo.
- Multi-tenant with row-level `firmId` scoping via `TenantContext`.
- Truck owners / trucks / drivers are optional master records; `Challan.truckNo`
  is a required free-text string regardless.
- Per-client billing mode: `PER_CHALLAN` or `MONTHLY`; lump-sum payments
  auto-allocate against oldest unpaid.
- Auth = email + password (JWT). No Google OAuth in v1.

## Domain model

The challan ("LR" / "Lorry Receipt" / "Bilty") is the central entity. Field
list mirrors the user's physical challan (Jai Badri Vishal Transport, LR No.
008, dated 5/4/26).

### Tables (Phase-tagged)

**Phase 1 (shipped):**

- **Firm** — id, name, createdAt, updatedAt. Future fields: tagline, address,
  gstin, mobile, email, jurisdiction, logoUrl.
- **User** — id, email, passwordHash, role (`ADMIN` | `TRANSPORT_OWNER` |
  `TRANSPORT_EMPLOYEE`), firmId (nullable for `ADMIN`).

**Phase 2 (master data):**

- **Client** — firmId, name, gstin, phone, address, billingMode
  (`PER_CHALLAN` | `MONTHLY`), openingBalance, gstLiability default
  (`CONSIGNOR` | `CONSIGNEE`).
- **Party** — firmId, name, address, gstin, phone. Reusable book of
  consignors/consignees for autocomplete on challan. (A single client may act
  as consignor or consignee on different challans, so model both as Party.)
- **TruckOwner** — firmId, name, phone, address, panNo, bankDetails.
- **Truck** — firmId, truckNo (e.g. "MP09 1010"), ownerId, capacity.
- **Driver** — firmId, name, phone, licenseNo.

**Phase 3 (challan lifecycle):**

- **Challan** — fields mirror the printed LR:
  - id, firmId
  - lrNo (e.g., "008"), pageNo (e.g., "615120"), date
  - consignorPartyId, consignorGstin (snapshot)
  - consigneePartyId, consigneeGstin (snapshot), consigneePhone
  - fromLocation, toLocation
  - **truckNo** (required string), truckId? (FK), driverName, driverId? (FK),
    truckOwnerName, truckOwnerId? (FK)
  - insurancePolicyNo, insuranceDate, insuranceNote, riskType
    (`CARRIER_RISK` | `OWNER_RISK`)
  - articlesCount, description, netWeight, chargedWeight, rate
  - freight, labourCharges, statisticalCharges, otherCharges, total (computed)
  - paymentTerms (`TO_BE_BILLED` | `TO_PAY` | `PAID`), gstPayableBy
    (`CONSIGNOR` | `CONSIGNEE`)
  - clientId (the party YOU bill — usually consignor or consignee)
  - advancePaid, status (`LOADED` | `DELIVERED` | `BILLED` | `CLOSED`)
  - imageUrl, deliveredOn, deliveryNote, createdAt, updatedAt

- **ChallanExtraCharge** — challanId, type (`LOADING` | `UNLOADING` | `HALT` |
  `LOCAL` | `DETENTION` | `OTHER`), amount, paidBy (`FIRM` | `CLIENT` |
  `TRUCK_OWNER`), note. Captured on the delivery update.

**Phase 4:**

- **TruckOwnerPayment** — challanId, amount, paidOn, mode (`CASH` | `BANK` |
  `UPI` | `CHEQUE`), reference, note.
- **Expense** — firmId, challanId? (nullable for general firm expenses),
  category, amount, date, note.

**Phase 5:**

- **Invoice** — firmId, clientId, invoiceNo, period (for monthly),
  challanIds[], subtotal, gst, total, issuedOn, status.
- **ClientPayment** — firmId, clientId, amount, paidOn, mode, reference,
  allocations[] (challanId or invoiceId, amount). Auto-allocate oldest first
  with manual override.

## Roles & permissions

| Capability | `ADMIN` | `TRANSPORT_OWNER` | `TRANSPORT_EMPLOYEE` |
|---|---|---|---|
| Manage all firms (list, suspend, view) | ✅ | ❌ | ❌ |
| Platform usage / SaaS billing dashboard | ✅ | ❌ | ❌ |
| Firm signup / firm settings | ❌ | ✅ (own firm) | ❌ |
| Master data (clients, parties, trucks, owners, drivers) | ❌ | ✅ | read-only |
| Create challan | ❌ | ✅ | ✅ |
| Update challan basic fields (truck, route, weights, image) | ❌ | ✅ | ✅ |
| Set / change `clientId` on challan | ❌ | ✅ | ❌ |
| Edit `freight`, `total`, extra charges | ❌ | ✅ | ❌ |
| Truck owner payments | ❌ | ✅ | ❌ |
| Expenses | ❌ | ✅ | ❌ |
| Generate / send invoice | ❌ | ✅ | ❌ |
| Record client payments | ❌ | ✅ | ❌ |
| Reports (firm-level) | ❌ | ✅ | read-only |

Enforcement: `@UseGuards(JwtAuthGuard, RolesGuard)` + `@Roles(...)` on
controllers; field-level checks (e.g. `clientId`, `freight`) in
`ChallanService.update`.

## Phased roadmap

Each phase ends with a working deliverable + a `STATUS.md` checkpoint.

### Phase 0 — Repo & tooling (DONE)

pnpm workspace, ESLint, Prettier, TS strict, Docker Compose (Postgres +
MinIO), empty NestJS + Vite apps, `.env.example`, root README.

### Phase 1 — Auth & multi-tenancy (DONE)

`Firm`, `User`, `Role` enum + initial migration. NestJS `AuthModule`, JWT,
`JwtAuthGuard`, `RolesGuard`, request-scoped `TenantContext`. React signup,
login, protected `/dashboard` calling `/me`.

### Phase 2 — Master data

Prisma models for Client, Party, TruckOwner, Truck, Driver. CRUD APIs with
firmId scoping + class-validator DTOs. React pages: list, create, edit,
delete with TanStack Query. Read-only views for `TRANSPORT_EMPLOYEE`.

### Phase 3 — Challan lifecycle

Prisma `Challan`, `ChallanExtraCharge`. Create challan (loaded) — form +
image upload to MinIO/S3 (signed URLs). Update on delivery — add charges,
mark `DELIVERED`. List / detail / filters (date, client, truck, status).
Likely splits into 3a (create + upload) / 3b (delivery update + filters).

### Phase 4 — Truck-owner payments + per-challan profit

`TruckOwnerPayment` + `Expense`. Record payments per challan. Per-challan
profit = freight + extras billed − truck-owner payment − expenses.

### Phase 5 — Client billing & ledger

Per-challan billing flow (mark challan billed, generate line item). Monthly
invoice generation. `ClientPayment` with auto-allocation (oldest unpaid
first) + manual override. Client ledger view: opening balance, charges,
payments, running balance.

### Phase 6 — Reports & dashboards

**Firm dashboard** (`TRANSPORT_OWNER`): this-month trips, freight billed,
freight collected, profit, outstanding receivables, payables to truck
owners, recent challans, recent payments.

**Reports** (firm-level, with date range + filter + CSV export):

1. Trip-wise profit report
2. Client outstanding / ledger with aging buckets (0-30 / 30-60 / 60-90 / 90+)
3. Truck-owner payable report
4. Expense report (by category, period, per-challan vs general)
5. Truck utilization report (only when Truck master is used)
6. Route profitability report (source → destination)
7. GST summary (consignor-paid vs consignee-paid)

**Platform admin dashboard** (`ADMIN`): all firms list (active / suspended),
per-firm usage (users, challans this month, storage), per-firm subscription
status (placeholder until real billing lands), platform-wide totals.

### Phase 7 — Polish & local demo

Empty states, loading skeletons, error toasts, seed script with demo data,
README walkthrough.

### Phase 8+ (later sessions)

OCR auto-fill (Claude vision or AWS Textract), React Native mobile (offline
challan creation), WhatsApp / SMS sharing, GST invoice PDFs, cloud deploy
(Railway / Render → AWS later), real SaaS billing (Stripe / Razorpay), 2FA.

## Sample challan (reference)

Reviewed: **Jai Badri Vishal Transport** (Pithampur, Indore), LR No. 008,
dated 5/4/26, Truck MP-09 1010, freight ₹38,500. Confirmed fields: LR/page
no, date, consignor + consignee with GSTIN/address/phone, from/delivery-at,
insurance, risk type, articles count, description, net + charged weight,
rate, freight, labour / statistical / other charges, total, "to be billed
/ to pay", GST liability party. Reflected in the `Challan` model above.
