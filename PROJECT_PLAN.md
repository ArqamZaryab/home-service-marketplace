# Home Service Marketplace — Project Plan

> **Status:** Planning Phase (Pre-Implementation)  
> **Source Document:** Software Requirements Specification — Home Service Marketplace (Group E — Software Engineering)  
> **Scope Note:** This document defines the SRS analysis, Minimum Viable Product (MVP), technology stack, development rules, and SRS gap resolutions. **No application code is written during this phase.**

---

## 1. SRS Analysis Summary

### 1.1 Project Purpose & Problem Statement
Customers struggle to locate and compare reliable local home-service workers (plumbers, electricians, carpenters, painters, cleaners, and repair technicians) because service details, availability, contact details, and past feedback are scattered. The Home Service Marketplace centralizes provider discovery, service requests, status tracking, and verified customer reviews in a responsive web application.

The platform explicitly acts as a **discovery and coordination tool**—it does **not** guarantee provider safety, certification, availability, or service quality.

### 1.2 User Classes & Permissions
| Role | Primary Capabilities | Scope Priority |
| :--- | :--- | :--- |
| **Customer** | Register/sign in, browse categories, search/filter providers, view provider profiles & reviews, submit service requests, track own request statuses, review completed requests, manage own requests & reviews. | **MVP (Core)** |
| **Service Provider** | Register/sign in, create/update own service & contact profile, view incoming requests assigned to them, update request status (`Accept`, `Decline`, `Complete`). | **MVP (Core)** |
| **Administrator** | Manage service categories and remove/deactivate duplicate or inappropriate provider listings. | **Post-MVP / Optional (`FR-11`)** |

### 1.3 Core End-to-End Workflow (`SRS 2.4`)
```text
Customer registers/logs in
  → Browses service categories & searches providers (by category + service area)
  → Views provider profile, contact details & existing ratings/reviews
  → Submits a service request (description, preferred time, private contact details)
  → Provider reviews incoming request & updates status (Accepted / Declined)
  → Both parties track status; Provider marks Accepted request as Completed
  → Customer submits rating & written review on Completed request
  → Review appears on the Provider's public profile
```

### 1.4 Constraints & Non-Functional Requirements
- **Usability (`NFR-01`):** Plain labels, intuitive navigation, non-technical language.
- **Responsive Design (`NFR-02`):** Accessible across mobile and desktop viewports.
- **Performance (`NFR-03`):** Common pages and searches respond within ~3 seconds on a typical demonstration dataset.
- **Security (`NFR-04`):** Hashed passwords (never plain text), strict input validation, role-based access control, and isolation of private request details from unrelated users.
- **Privacy (`NFR-05`):** Collect only necessary coordination fields; **customer home addresses must never be displayed publicly**.
- **Reliability (`NFR-06`):** Accounts, profiles, requests, and reviews persist across page refreshes and server restarts.
- **Data Integrity (`NFR-07`):** Validate required fields and foreign-key references; enforce review linkage to the correct provider and completed request.
- **Maintainability (`NFR-08`):** Strict separation between UI, application/business logic, and data storage.
- **Accessibility (`NFR-09`):** Sufficient contrast, labeled controls, and **request statuses communicated with text/icons—never color alone**.

### 1.5 Explicitly Out of Scope (v1)
Online payments, live GPS tracking, automated background/identity checks, guaranteed service quality, dispute resolution, and built-in real-time chat.

---

## 2. Minimum Viable Product (MVP) Definition

Per Section 3 & Section 6 of the SRS, **FR-01 through FR-10** (supported by **FR-12** validation/messaging) form the MVP. **FR-11 (Basic Administration)** is deferred to a post-MVP milestone so core customer/provider workflows are rock-solid first.

### Included in MVP (Milestones 0–4)
1. **Accounts & RBAC (`FR-01`, `FR-02`):** Customer and Service Provider registration, login, logout, session persistence, and strict route/API authorization.
2. **Service Categories (`FR-03`):** Seeded core categories (Plumbing, Electrical Work, Carpentry, Painting, Cleaning, Repairs).
3. **Provider Profiles & Discovery (`FR-04`, `FR-05`, `FR-06`):** Provider profile creation/editing with required-field checks; customer search/filtering by category and service area; clear "no results" messaging; public provider detail page with rating summary.
4. **Service Requests & Status Tracking (`FR-07`, `FR-08`, `FR-10`):** Request creation form, customer & provider dashboards, enforced status workflow (`Pending`, `Accepted`, `Declined`, `Completed`, plus `Cancelled` for customer withdrawal), and strict ownership/privacy rules.
5. **Ratings & Reviews (`FR-09`, `NFR-07`):** Customers submit 1–5 star rating + written comment strictly on `Completed` requests they own; reviews render on provider profile.
6. **Validation, Feedback & Destructive Confirmations (`FR-12`, `NFR-09`):** Inline validation, clear toast/banner feedback, confirmation dialogs before destructive actions, and accessible status badges.

### Deferred Beyond MVP (Milestone 5)
- **Basic Administration (`FR-11`):** Admin dashboard to add/edit/toggle categories and deactivate/remove duplicate or inappropriate provider listings.

---

## 3. Proposed Technology Stack

The stack is intentionally **simple, cohesive, and standard**—avoiding unnecessary complexity (no microservices, GraphQL, Redux boilerplate, or multi-container orchestration) while enforcing clean modularity (`NFR-08`).

| Layer | Choice | Justification |
| :--- | :--- | :--- |
| **Language** | **TypeScript** (Frontend & Backend) | Single language across the entire team; compile-time types catch API/schema mismatches early. |
| **Frontend** | **React 18 + Vite + React Router** | Fast local dev, simple component model, zero SSR hydration complexity, clean feature-folder organization. |
| **Styling** | **Tailwind CSS** | Rapid responsive design (`NFR-02`) and consistent accessible contrast/spacing (`NFR-09`) without custom CSS sprawl. |
| **Backend** | **Node.js + Express** | Lightweight, transparent HTTP routing with clean middleware pipelines for auth, RBAC, and validation. |
| **Validation** | **Zod** | Declarative input validation (`FR-12`, `NFR-04`) producing clear, user-friendly field error messages. |
| **Database & ORM** | **SQLite + Prisma ORM** *(PostgreSQL-ready)* | Zero-config local file persistence (`NFR-06`) for development/demo with relational FK enforcement (`NFR-07`). Switching to PostgreSQL later requires only changing the Prisma datasource URL. |
| **Authentication** | **JWT (HTTP-only cookie or Bearer token) + `bcryptjs`** | Stateless/portable auth, industry-standard password hashing (`NFR-04`), and pure-JS `bcryptjs` avoids Windows native build issues. |
| **Testing** | **Vitest + Supertest + React Testing Library** | One unified test runner across backend unit/API tests and frontend component tests. |

---

## 4. Development Rules for Change Isolation

To guarantee that modifying one feature (e.g., redesigning the Login page or adding a field to Reviews) never ripples across unrelated parts of the codebase, all contributors must follow these rules:

1. **Strict 3-Layer Boundary (`NFR-08`):**
   - **UI (`client/`)** never contains database logic or security-critical authorization decisions; it communicates solely via `client/src/services/*.api.ts`.
   - **Routes & Controllers (`server/src/modules/*/`)** only parse/validate HTTP input and format standard JSON responses. They never contain business rules or Prisma queries.
   - **Services (`*.service.ts`)** contain all business rules, state transitions, and ownership checks. They never import Express (`req`/`res`).
   - **Repositories (`*.repository.ts`)** are the *only* files allowed to import and call Prisma.
2. **Feature Module Independence:**
   - Backend modules (`auth`, `categories`, `providers`, `requests`, `reviews`, `admin`) communicate only through exported service functions or shared types—never by querying another module's repository or tables directly.
   - Frontend feature folders (`client/src/features/<feature>/`) own their pages, feature-specific components, and hooks. Features must **not** import internal components from sibling features (only from `components/ui/`, `components/layout/`, `hooks/`, or `services/`).
3. **Stable API Response Envelope:**
   - Every backend endpoint returns a consistent structure (`{ success, data, message, errors? }`) processed by a single frontend `httpClient`. Changing an internal DB column name does not break the UI as long as the DTO/response contract is mapped cleanly in the service/controller.
4. **Centralized Auth & RBAC Middleware:**
   - Authentication (`authenticate`) and role checks (`requireRole`) live in `server/src/middleware/` and are attached declaratively to routes. Changing how tokens are verified never requires editing business services.
5. **Centralized Validation & Error Handling:**
   - All Zod schemas live in each module's `*.schema.ts`. All thrown domain errors (`AppError`, `NotFoundError`, `ForbiddenError`, `ValidationError`) are caught by one global error-handler middleware (`server/src/middleware/errorHandler.ts`).
6. **No Cross-Feature UI Coupling:**
   - Shared UI elements (buttons, inputs, modals, status badges, confirmation dialogs) live in `client/src/components/ui/`. Modifying the Login page UI must only touch `client/src/features/auth/`.
7. **Database Migrations Over Ad-Hoc Edits:**
   - Every schema change goes through a versioned Prisma migration and corresponding repository/DTO update, keeping seed data and test fixtures in sync.

---

## 5. SRS Gaps, Ambiguities & Recommended Resolutions

The following unclear, missing, or potentially conflicting requirements were identified in the SRS and resolved below as **explicit design assumptions** for team sign-off before coding begins:

| # | SRS Reference | Issue / Ambiguity | Recommended Design Resolution |
| :--- | :--- | :--- | :--- |
| **G-01** | `FR-01`, `Section 5 (User)` | `User` specifies `email/phone`, leaving unclear whether users register with email, phone, or both, and whether either must be unique. | Require **unique `email`** for login/account identity plus an optional/required **`phone`** contact field. This avoids duplicate-account ambiguity during authentication. |
| **G-02** | `FR-07`, `NFR-05`, `Section 5 (Service Request)` | `FR-07` asks customers for "necessary contact details" and `NFR-05` forbids displaying a customer's home address publicly, yet `Service Request` in Section 5 omits a `contact_details` / `service_address` field. | Add `contactPhone` and `serviceAddress` fields directly on `ServiceRequest`. Expose them **only** to the request's owning customer and assigned provider (`NFR-04`, `NFR-05`), never on public endpoints or reviews. |
| **G-03** | `FR-05`, `FR-06`, `Section 5 (Provider Profile)` | `FR-05` refers to "services" (plural), while `Provider Profile` has a single `category` field. | Keep a clean primary `categoryId` FK on `ProviderProfile` for MVP simplicity, plus a `servicesOffered` / `description` text field listing specific tasks (e.g., "Pipe repair, tap installation"). A many-to-many table can be added later without breaking the module boundary. |
| **G-04** | `FR-01`, `FR-04`, `FR-06` | A newly registered Provider (`FR-01`) may not yet have completed their `Provider Profile` (`FR-06`). Should incomplete providers show up in search (`FR-04`)? | Only list providers in search results when `ProviderProfile` exists, `activeStatus = true`, and required fields (`categoryId`, `serviceArea`, `contactDetails`) are populated. Prompt new providers to complete their profile upon first login. |
| **G-05** | `FR-04`, `Section 5` | `serviceArea` format is unspecified; free-text causes missed search matches (e.g., "DHA" vs "Defence"). | Store `serviceArea` as a normalized string and perform **case-insensitive partial matching** (`contains`) alongside optional category filtering, plus suggested area hints in the UI. |
| **G-06** | `FR-08`, `FR-10`, `FR-12` | `FR-08` lists `Pending, Accepted, Declined, Completed`, but does not specify who marks a request `Completed` or how a customer cancels a `Pending` request (`FR-10` / `FR-12`). | Allow **Provider** to transition `Pending → Accepted | Declined` and `Accepted → Completed`. Add `Cancelled` status so **Customer** can cancel their own `Pending` (or `Accepted`) request via a confirmation dialog (`FR-12`). |
| **G-07** | `FR-09`, `NFR-07`, `Section 5 (Review)` | SRS says `request ID (where used)` and `where enforced, a completed request`, leaving review enforcement optional/ambiguous. | Strictly enforce **1 review per `Completed` request**, submitted only by the customer who owns that request (`NFR-07`). Use a 1–5 integer rating scale and allow customers to edit/delete their own review (`FR-10`) with confirmation (`FR-12`). |
| **G-08** | `Section 5 (Provider Profile)`, `1.2` | `availability` field format is undefined (boolean vs. schedule text) and not explicitly listed in `FR-05`. | Represent availability with a clear status (`AVAILABLE` / `BUSY` / `UNAVAILABLE`) plus an optional short `availabilityNote` (e.g., "Mon–Sat, 9am–6pm"), displayed on the Provider Detail card. |
| **G-09** | `2.3`, `FR-05` | `2.3` states contact info must be protected and shown only when needed, whereas `FR-05` displays provider contact details on the provider profile. | Display provider business contact details (`phone`/public contact) on `ProviderDetails` to signed-in users (or publicly if listed as business contact), while keeping **customer** personal phone/home address strictly private to active requests. |
| **G-10** | `FR-01`, `FR-11` | `FR-01` only mentions customer and provider registration—no mechanism is defined for creating Admin accounts, nor whether "remove listings" means soft- or hard-delete. | Seed a default Admin account via CLI/seed script (no public admin self-registration). Implement listing/category removal as **soft-deactivation (`activeStatus = false`)** so historical requests and reviews remain intact (`NFR-07`). |
| **G-11** | `FR-01`, `NFR-04` | Password rules, logout, and password reset are omitted. | Enforce minimum password policy (e.g., >= 8 chars) and provide clean Logout + session expiration handling in MVP. Password reset via email is deferred unless an email service is approved. |
| **G-12** | `FR-12` | "Confirm destructive actions" does not enumerate which actions are destructive. | Require explicit confirmation modals for: (1) Customer cancelling a request, (2) Provider declining a request, (3) Customer deleting a review, and (4) Admin deactivating a category or provider listing. |
