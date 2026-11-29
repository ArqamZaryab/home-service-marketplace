# Home Service Marketplace — Milestones & Testing Strategy

> **Status:** Planning Phase (Pre-Implementation)  
> **MVP Boundary:** Milestones **M0 through M4** deliver the complete MVP (`FR-01`–`FR-10`, `FR-12`, `NFR-01`–`NFR-09`). **M5** adds optional `FR-11` Administration and final QA polish.

---

## 1. Milestone Dependency Graph & Module Independence

```text
  [M0: Foundation, DB Schema & Shared Infrastructure]
                         |
                         v
  [M1: Auth & Role-Based Access Control (auth)]
             |                        |
             v                        v
  [M2: Categories &           (M2 depends on M1 only for
   Providers (categories,      Provider profile ownership;
   providers)]                 public search is read-only)
             |
             v
  [M3: Service Requests & Status Tracking (requests)]
             |
             v
  [M4: Ratings & Reviews (reviews)]  <--- MVP COMPLETE
             |
             v
  [M5: Basic Admin & QA Audit (admin - Optional FR-11)]
```

### Module Independence Matrix
| Module | Depends On | Independent From | Why This Matters |
| :--- | :--- | :--- | :--- |
| **`auth`** | `User` table, `middleware` | `categories`, `providers`, `requests`, `reviews`, `admin` | Changing login UI, password policy, or token format never touches marketplace features. |
| **`categories`** | `ServiceCategory` table | `auth` (public read), `requests`, `reviews` | Category display & filtering remain intact regardless of booking or review changes. |
| **`providers`** | `categories` (FK), `auth` (owner userId) | `requests` internals, `admin` | Provider search & profile editing work independently of request workflows. |
| **`requests`** | `auth` (customer), `providers` (target) | `reviews` internals, `admin` | Request creation and status tracking do not depend on the review module. |
| **`reviews`** | `requests` (must be `COMPLETED`), `providers` | `admin`, `categories` | Reviews can be modified or extended without risking request status logic. |
| **`admin` (`FR-11`)** | `auth` (`ADMIN` role), `categories`, `providers` | `requests`, `reviews` | Completely pluggable; can be omitted or added later without refactoring core modules. |

---

## 2. Detailed Milestone Plan

### Milestone 0: Project Foundation, Tooling & Database Schema — **[COMPLETED]**
- **Status:** Verified and completed (`server/` & `client/` typechecks, builds, Prisma initial migration, 6-category seed, 6 backend tests, 7 frontend tests, and live `/api/v1/health` + Vite proxy check passed).
- **Objective:** Set up the modular folder skeleton, environment configuration, Prisma database schema, seed data, global error/response utilities, and test runners.
- **Scope:**
  - Initialize `client/` (Vite + React + TS + Tailwind) and `server/` (Express + TS + Prisma + Zod + Vitest).
  - Define Prisma schema for `User`, `ServiceCategory`, `ProviderProfile`, `ServiceRequest`, and `Review` (`SRS Section 5`).
  - Create seed script with the 6 core categories (Plumbing, Electrical Work, Carpentry, Painting, Cleaning, Repairs).
  - Build backend `errorHandler`, standard JSON response helper, and `GET /api/v1/health`.
  - Build frontend `httpClient` and basic responsive app shell.
- **Deliverables:**
  - Running dev servers (frontend + backend) connected to persisted SQLite DB.
  - Applied initial migration & executed seed script.
  - Shared UI primitives (`Button`, `Input`, `Alert`, `ConfirmModal`, `StatusBadge`).
- **Testing Requirements:**
  - API smoke test verifying `GET /api/v1/health` returns `200` and DB connectivity succeeds.
  - Seed script verification test confirming the 6 categories exist idempotently.
  - Frontend smoke test confirming the root app renders without runtime errors.

---

### Milestone 1: Authentication & Role-Based Access Control (`FR-01`, `FR-02`, `FR-12`, `NFR-04`) — **[COMPLETED]**
- **Status:** Verified and completed (`server/` & `client/` typechecks, builds, 19 backend tests including unit + auth/RBAC integration tests, and 10 frontend tests passed).
- **Objective:** Enable Customers and Service Providers to register, sign in, stay authenticated across refreshes, and access only role-permitted features.
- **Scope:**
  - Backend `auth` module: `register` (Customer/Provider only; blocks Admin self-registration), `login`, `logout`, `me`.
  - Password hashing with `bcryptjs`; JWT auth middleware (`authenticate`) and RBAC guard (`requireRole`).
  - Frontend `AuthContext`, `LoginPage`, `RegisterPage`, `ProtectedRoute`, `RoleGuard`, and role-aware `Navbar`.
  - Clear inline validation & server error feedback (`FR-12`).
- **Deliverables:**
  - Secure registration and login flows for Customer and Provider roles.
  - Session persistence across browser refresh (`NFR-06`).
- **Testing Requirements:**
  - **Unit Tests:** Password hash & verify; JWT sign/verify helper; Zod registration/login validation schemas.
  - **API Integration Tests:** Successful Customer/Provider registration; duplicate email returns `409`; invalid credentials return `401`; unauthenticated `/auth/me` returns `401`; Customer calling Provider-only route returns `403`.
  - **Frontend Component Tests:** Login & Register form validation errors, loading state, and role-based nav rendering.

---

### Milestone 2: Service Categories & Provider Discovery (`FR-03`, `FR-04`, `FR-05`, `FR-06`, `NFR-02`, `NFR-03`) — **[COMPLETED]**
- **Status:** Verified and completed (`server/` & `client/` typechecks, builds, 27 backend tests including category & provider unit/integration tests, 13 frontend tests, and live `/api/v1/categories` + `/api/v1/providers` verification passed).
- **Objective:** Allow providers to manage their service profiles and allow customers to browse categories, search/filter providers, and inspect provider details.
- **Scope:**
  - Backend `categories` module (`GET /categories` active only).
  - Backend `providers` module (`GET /providers` with `category`, `area`, `q` filters; `GET /providers/:id`; `GET /providers/me`; `PUT /providers/me` with required-field validation).
  - Frontend `CategoryGrid`, `ProviderSearchPage` (filters + clear "No matching providers found" empty state), `ProviderDetailPage` (bio, services, area, availability, contact details, rating summary), and `ProviderProfilePage` (for providers to create/edit profile).
- **Deliverables:**
  - Searchable, filterable provider directory on mobile & desktop.
  - Provider profile management screen enforcing required fields before save.
- **Testing Requirements:**
  - **Unit Tests:** Search query filter builder; provider profile Zod validation (missing required fields rejected).
  - **API Integration Tests:** Filter by category; filter by service area (case-insensitive); incomplete/inactive provider profiles excluded from public search; Customer cannot call `PUT /providers/me` (`403`).
  - **Frontend Component Tests:** Search/filter UI updates results; empty-results message renders cleanly (`FR-04`, `FR-12`); provider profile form shows validation feedback.
  - **Non-Functional Check:** Search response latency < 3s (`NFR-03`); responsive layout check at `375px` and `1280px` (`NFR-02`).

---

### Milestone 3: Service Request Workflow & Status Tracking (`FR-07`, `FR-08`, `FR-10`, `FR-12`, `NFR-05`, `NFR-09`) — **[COMPLETED]**
- **Status:** Verified and completed (`server/` & `client/` typechecks, builds, 33 backend tests including state-machine & request workflow/privacy integration tests, and 16 frontend tests passed).
- **Objective:** Enable customers to submit service requests and allow customers and providers to view and update request statuses with strict privacy and ownership rules.
- **Scope:**
  - Backend `requests` module: `POST /requests`, `GET /requests/mine` (role-scoped), `GET /requests/:id`, `PATCH /requests/:id/status`.
  - State machine enforcement (`Pending → Accepted | Declined | Cancelled`, `Accepted → Completed | Cancelled`).
  - Privacy enforcement (`NFR-05`): `serviceAddress` and `contactPhone` strictly scoped to request owner & assigned provider.
  - Frontend `RequestForm` (from Provider Detail page), `CustomerRequestsPage`, `ProviderRequestsPage`, accessible `StatusBadge` (icon + text per `NFR-09`), and `ConfirmModal` for Decline / Cancel (`FR-12`).
- **Deliverables:**
  - Complete end-to-end service request submission and status tracking for both roles.
- **Testing Requirements:**
  - **Unit Tests:** Exhaustive state-machine matrix testing all valid and invalid status transitions; ownership guard tests.
  - **API Integration Tests:** Customer creates request (`Pending`); unrelated customer/provider receives `403`/`404` on `GET /requests/:id`; Customer cannot `Accept` or `Complete` a request (`403`); Provider cannot `Cancel` on behalf of customer; public endpoints never leak `serviceAddress`.
  - **Frontend Component Tests:** Request form validation; `StatusBadge` renders non-color text + icon; `ConfirmModal` blocks Cancel/Decline until confirmed.

---

### Milestone 4: Ratings & Reviews — MVP Completion (`FR-09`, `FR-10`, `NFR-07`) — **[COMPLETED]**
- **Status:** Verified and completed (`server/` & `client/` typechecks, builds, 45 backend tests across 16 suites, and 21 frontend tests across 7 suites passed).
- **Objective:** Allow customers to submit, view, and manage ratings and written reviews for completed requests, displaying verified feedback on provider profiles.
- **Scope:**
  - Backend `reviews` module: `POST /reviews`, `GET /providers/:providerId/reviews`, `PATCH /reviews/:id`, `DELETE /reviews/:id`.
  - Data integrity guards (`NFR-07`): verify request exists, belongs to logged-in customer, and has status `COMPLETED`; enforce 1 review per request.
  - Provider rating aggregation (`averageRating`, `reviewCount`) updated dynamically on provider queries.
  - Frontend `ReviewModal` / form accessible from `Completed` requests, `ReviewList` on `ProviderDetailPage`, and `ConfirmModal` for deleting own review (`FR-10`, `FR-12`).
- **Deliverables:**
  - Complete MVP satisfying **all Priority `FR-01`–`FR-10` + `FR-12` + `NFR-01`–`NFR-09`** and **SRS Section 6 Acceptance Criteria**.
- **Testing Requirements:**
  - **Unit Tests:** Review eligibility check (reject non-completed requests, reject duplicate review); rating average calculation.
  - **API Integration Tests:** Customer submits review on own `COMPLETED` request -> `201`; submitting on `PENDING`/`ACCEPTED`/`DECLINED` request -> `400/409`; submitting on another user's request -> `403`; duplicate review on same request -> `409`; deleting own review works and updates provider average.
  - **End-to-End Acceptance Walkthrough:** Manual/automated verification of all 7 bullet points in SRS Section 6.

---

### Milestone 5: Basic Administration & Final QA Hardening *(Optional / Post-MVP: `FR-11`)*
- **Objective:** Implement basic admin moderation tools (if time permits) and perform full cross-browser, accessibility, privacy, and performance verification.
- **Scope:**
  - Backend `admin` module: category CRUD (`POST`, `PATCH` active status), list all providers, soft-deactivate/reactivate duplicate or inappropriate provider listings.
  - Seed script for initial Admin user (no public admin signup).
  - Frontend `AdminDashboardPage` guarded by `ADMIN` role with confirmation modals for deactivating categories/listings.
  - Full audit against `NFR-01` through `NFR-09`.
- **Deliverables:**
  - Isolated `admin` feature module and verified QA / Acceptance Sign-off checklist.
- **Testing Requirements:**
  - **API Integration Tests:** Non-admin users receive `403` on all `/admin/*` endpoints; deactivating a provider removes them from `GET /providers` search while preserving historical `ServiceRequest` and `Review` records (`NFR-07`).
  - **Regression & NFR Audit:** Full backend + frontend test suite pass; keyboard navigation & contrast check (`NFR-09`); mobile (`375px`) & desktop (`1280px`) usability pass (`NFR-02`); response times < 3s (`NFR-03`).

---

## 3. Cross-Cutting Testing Strategy Summary

| Test Level | Tooling | Scope & Purpose | When Run |
| :--- | :--- | :--- | :--- |
| **Unit Tests** | Vitest | Zod schemas, state machine transitions, ownership logic, rating math, utility formatters. | Every commit / PR |
| **API Integration Tests** | Vitest + Supertest + Test SQLite DB | Real HTTP requests through Express routes -> controllers -> services -> Prisma DB; verifies auth, RBAC, privacy projection, and FK integrity. | End of every Milestone |
| **Frontend Component Tests** | Vitest + React Testing Library | Form validation, empty/error states, confirmation dialogs, accessible badges (`NFR-09`). | End of every Milestone |
| **E2E Acceptance Checklist** | Scripted manual / Playwright *(optional)* | Full SRS Section 2.4 user journey across Customer and Provider on desktop & mobile viewports. | M4 (MVP) & M5 (Final) |
