# CoreStack — Demo Frontend (mock data) Design

**Date:** 2026-07-21
**Goal:** Clickable, mock-data frontend across every app so the platform can be demoed and feature gaps identified. Frontend-only — no backend wiring.

## Decisions (locked)

- **Scope:** full demo — CRM, POS, Stock, Chat, Cabang/Settings/Integrations.
- **Integrations depth:** connector catalog + connect-flow mock (dialog with mock API key, connected/disconnected status). This is the flagship (CoreStack = customizable integrations).
- **Data:** static TS fixtures + `@faker-js/faker`. Interactive state (POS cart, deals board) via Zustand. No React Query layer for demo pages — keep pages simple client components.
- **Routes:** flat under `/[orgSlug]/<segment>` (matches existing overview/product/users/settings/chat). App association via `app-config.ts` `basePaths`.
- **Conventions:** `PageContainer` for headers, existing `ui/table` data-table for lists, `Icons` from `@/components/icons` only, sentence-case labels, single quotes / 2-space (oxfmt).

## Page inventory

| App | Route | Page |
|---|---|---|
| CRM | /overview | Dashboard (exists) |
| CRM | /customers, /customers/[id] | Customer list + detail |
| CRM | /deals | Pipeline board (repurpose Kanban) |
| CRM | /timeline | Activity timeline |
| CRM | /orders | Orders table |
| CRM | /reports | Sales reports (charts) |
| POS | /pos | Checkout (product grid + cart) |
| POS | /pos/sessions | Cashier sessions |
| Stock | /product | Catalog (exists) |
| Stock | /inventory | Stock levels per warehouse |
| Stock | /purchase-orders | Purchase orders |
| Stock | /suppliers | Suppliers |
| Chat | /chat | Inbox (exists, polish) |
| Cabang | /users | Members (exists) |
| Cabang | /settings | Settings (expand) |
| Cabang | /integrations | Connector catalog + connect flow |
| Cabang | /audit | Audit logs |
| Cabang | /profile | Profile (exists) |

**Removed:** forms/elements/react-query demos (done). **Repurposed:** Kanban → Deals board.

## Task breakdown

- **T0 (plumbing, done by main):** add icons; `lib/mock/` fixture helpers; update `app-config.ts` urls (coming-soon → real routes) + basePaths.
- **T1:** CRM Customers (list + detail) + Timeline.
- **T2:** CRM Deals board (repurpose Kanban) + Orders + Reports.
- **T3:** POS Checkout + Sessions.
- **T4:** Stock Inventory + Purchase orders + Suppliers.
- **T5:** Settings expand + Integrations (connector catalog + connect dialog) + Audit logs.
- **T6 (integrate, main):** nav/active states, drop coming-soon links, tsc verify, run dev.

T1–T5 create isolated feature folders + route `page.tsx` only — no edits to shared files (main owns those in T0/T6) to allow parallel execution.

## Verification

- `bunx tsc -p tsconfig.json --noEmit` → exit 0.
- `next dev` renders; rail + sidebar fixed; each app's menus navigate to real pages with mock data.
