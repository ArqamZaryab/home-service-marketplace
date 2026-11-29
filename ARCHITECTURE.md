# Home Service Marketplace — System Architecture

> **Status:** Planning Phase (Pre-Implementation)  
> **Primary Architectural Goal:** Maintain strict separation of concerns (`NFR-08`) and vertical feature modularity so any feature can be developed, tested, or modified independently.

---

## 1. High-Level Architecture Overview

The system uses a **Modular Client–Server Architecture** with a React Single-Page Application (SPA) communicating over a versioned REST JSON API (`/api/v1`) to a layered Express backend backed by a relational SQLite/PostgreSQL database via Prisma ORM.

```text
+-----------------------------------------------------------------------+
|                       FRONTEND (client/ - React + Vite)               |
|  +------------------+  +------------------+  +---------------------+  |
|  |  Feature Pages   |  | Shared UI &      |  | Auth Context &      |  |
|  |  (auth, search,  |  | Layout Components|  | Typed API Services  |  |
|  |   requests, etc.)|  | (Modal, Badge)   |  | (httpClient)        |  |
|  +--------+---------+  +--------+---------+  +----------+----------+  |
+-----------|---------------------|-----------------------|-------------+
            +---------------------+-----------------------+
                                  | HTTPS / REST JSON (/api/v1)
+---------------------------------v-------------------------------------+
|                       BACKEND (server/ - Express + TS)                |
|  +-----------------------------------------------------------------+  |
|  | Global Middleware: CORS, Helmet/Headers, Auth (JWT), RBAC, Zod  |  |
|  +-----------------------------------------------------------------+  |
|  | Feature Modules (Vertical Slices):                              |  |
|  |  [auth]   [categories]   [providers]   [requests]   [reviews]   |  |
|  |  [admin (optional FR-11)]                                       |  |
|  |                                                                 |  |
|  |  Each module strictly follows:                                  |  |
|  |   Routes -> Controllers -> Services -> Repositories             |  |
|  +-----------------------------------------------------------------+  |
|                                 | Prisma Client                       |
+---------------------------------|-------------------------------------+
                                  v
+-----------------------------------------------------------------------+
|              DATABASE (SQLite for Dev/Demo -> PostgreSQL)             |
|   Users | ServiceCategories | ProviderProfiles | ServiceRequests |    |
|   Reviews                                                             |
+-----------------------------------------------------------------------+
```

---

## 2. Backend Layered Module Architecture

Every backend feature module inside `server/src/modules/<module>/` is isolated into four single-responsibility layers:

| Layer | File Pattern | Responsibility | Forbidden Actions |
| :--- | :--- | :--- | :--- |
| **1. Schema & Types** | `<name>.schema.ts`, `<name>.types.ts` | Zod request validation schemas and DTO interfaces. | No HTTP or DB calls. |
| **2. Routes** | `<name>.routes.ts` | Express router mapping URLs to middleware (`authenticate`, `requireRole`, `validate`) and controller methods. | No business logic or DB calls. |
| **3. Controller** | `<name>.controller.ts` | Extracts validated params/body/user from `req`, calls service, returns standardized JSON response. | No SQL/Prisma, no state machine rules. |
| **4. Service** | `<name>.service.ts` | Core business rules, ownership enforcement (`FR-10`), status transitions (`FR-08`), privacy projection (`NFR-05`). | Must not import Express `Request`/`Response` or raw Prisma directly. |
| **5. Repository** | `<name>.repository.ts` | Encapsulates all Prisma queries and DB transactions for this module's aggregate. | No HTTP concepts or business policy decisions. |

### Cross-Module Communication Rules
- **No cross-repository imports:** e.g., `reviews.repository.ts` must never query `providerProfile` business rules; `reviews.service.ts` calls a clearly typed read interface from `requests.service.ts` (to verify request completion & ownership) and `providers.service.ts` (to verify provider existence).
- **Pluggable `admin` module (`FR-11`):** `admin` can be disabled or removed simply by unmounting `/api/v1/admin` in `server/src/app.ts` and removing the admin nav link on the frontend—zero impact on `auth`, `providers`, `requests`, or `reviews`.

---

## 3. Frontend Architecture

The frontend inside `client/src/` separates **reusable UI primitives**, **infrastructure/API adapters**, and **feature modules**:

- **`components/ui/`:** Stateless, accessible UI primitives (`Button`, `Input`, `Select`, `Card`, `StatusBadge`, `ConfirmModal`, `Alert`, `StarRating`). `StatusBadge` explicitly renders both an **icon + label** (`NFR-09`).
- **`components/layout/`:** Responsive `Navbar`, `MobileDrawer`, `PageContainer`, and `Footer` (`NFR-02`).
- **`services/`:** Centralized `httpClient.ts` (attaches auth token, normalizes API errors into user-friendly messages per `FR-12`) and feature-specific `*.api.ts` files.
- **`context/AuthContext.tsx`:** Holds authenticated user session (`id`, `name`, `role`), `login()`, `register()`, `logout()`, and loading state.
- **`routes/`:** `ProtectedRoute` and `RoleGuard` components enforcing `FR-02` on the client UI (backed by true enforcement on the server).
- **`features/<feature>/`:** Self-contained feature folders (`auth`, `categories`, `providers`, `requests`, `reviews`, `admin`), each holding its own pages, feature components, and feature hooks.

---

## 4. Data Model & Entity Relationships

Preserves all entities and relationships from **SRS Section 5**, with targeted additions (`contactPhone`, `serviceAddress` on `ServiceRequest`; `availabilityNote` on `ProviderProfile`) to satisfy `FR-07`, `NFR-05`, and `NFR-07`.

```text
User (1) -------- (0..1) ProviderProfile (M) -------- (1) ServiceCategory
  |                           |
  | (customerId)              | (providerId -> ProviderProfile.id)
  v                           v
ServiceRequest (1) -------- (0..1) Review
```

### Core Entities
1. **`User`**
   - `id` (UUID/CUID), `name`, `email` (unique), `phone`, `passwordHash`, `role` (`CUSTOMER | PROVIDER | ADMIN`), `accountStatus` (`ACTIVE | SUSPENDED`), `createdAt`, `updatedAt`.
2. **`ServiceCategory`**
   - `id`, `name` (unique), `slug` (unique), `description`, `activeStatus` (boolean), `createdAt`.
3. **`ProviderProfile`**
   - `id`, `userId` (unique FK → `User`), `categoryId` (FK → `ServiceCategory`), `bioDescription`, `servicesOffered`, `serviceArea`, `contactPhone`, `availabilityStatus` (`AVAILABLE | BUSY | UNAVAILABLE`), `availabilityNote`, `activeStatus` (boolean), `createdAt`, `updatedAt`.
   - *Derived read fields (computed or aggregated in query):* `averageRating`, `reviewCount`.
4. **`ServiceRequest`**
   - `id`, `customerId` (FK → `User`), `providerId` (FK → `ProviderProfile`), `serviceDescription`, `preferredTime`, `contactPhone` *(private)*, `serviceAddress` *(private — never publicly exposed)*, `status` (`PENDING | ACCEPTED | DECLINED | COMPLETED | CANCELLED`), `createdAt`, `updatedAt`.
5. **`Review`**
   - `id`, `requestId` (unique FK → `ServiceRequest` — enforces 1 review per completed request), `customerId` (FK → `User`), `providerId` (FK → `ProviderProfile`), `rating` (1–5 int), `comment`, `createdAt`, `updatedAt`.

---

## 5. Service Request State Machine (`FR-08`, `FR-10`)

Transitions are enforced exclusively in `requests.service.ts`. Any invalid transition returns `400 Bad Request` / `409 Conflict`.

```text
              [Provider Declines]
            +---------------------> DECLINED (terminal)
            |
PENDING ----+----[Customer Cancels]----> CANCELLED (terminal)
            |
            +----[Provider Accepts]----> ACCEPTED
                                            |
                    +-----------------------+-----------------------+
                    | [Provider Completes]                          | [Customer Cancels]
                    v                                               v
                COMPLETED (terminal; unlocks Review)            CANCELLED (terminal)
```

---

## 6. Security, Privacy & Accessibility Design

### Security (`NFR-04`)
- Passwords hashed with `bcryptjs` (cost factor >= 10); `passwordHash` is stripped from all API responses via explicit DTO mapping.
- All protected endpoints require valid JWT verification (`authenticate`).
- Role-restricted endpoints use `requireRole(...)`.
- Object-level authorization (`FR-10`): `requests` and `reviews` services verify `req.user.id === record.customerId` or `req.user.providerProfileId === record.providerId` before read/write.

### Privacy (`NFR-05`)
- Customer `serviceAddress` and `contactPhone` are stored strictly on `ServiceRequest` and returned **only** to the owning customer and the assigned provider.
- Public provider profiles and review lists only expose the reviewer's first/display name (never email, phone, or home address).

### Accessibility & UX (`NFR-01`, `NFR-02`, `NFR-09`, `FR-12`)
- Mobile-first responsive grid & stacked card layouts (`360px` mobile up to `1280px+` desktop).
- Request status badges combine **distinct icon + explicit text label + accessible color contrast** (e.g., `[Clock] Pending`, `[Check] Accepted`, `[X] Declined`, `[CheckCircle] Completed`, `[Ban] Cancelled`).
- All form fields have explicit `<label>` associations and inline validation errors.
- Destructive actions (`Cancel Request`, `Decline Request`, `Delete Review`, `Deactivate Listing`) trigger a `ConfirmModal` before executing.

---

## 7. Standardized API Contract Conventions

Base URL: `/api/v1`

### Standard JSON Envelope
```json
// Success
{
  "success": true,
  "message": "Service request submitted successfully.",
  "data": { }
}

// Validation or Domain Error
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "field": "preferredTime", "message": "Preferred time is required." }
  ]
}
```

### Planned Endpoint Groups
- **Auth:** `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- **Categories:** `GET /categories`
- **Providers:** `GET /providers?category=&area=&q=`, `GET /providers/:id`, `GET /providers/me`, `PUT /providers/me`
- **Requests:** `POST /requests`, `GET /requests/mine`, `GET /requests/:id`, `PATCH /requests/:id/status`
- **Reviews:** `POST /reviews`, `GET /providers/:providerId/reviews`, `PATCH /reviews/:id`, `DELETE /reviews/:id`
- **Admin *(Milestone 5)*:** `POST /admin/categories`, `PATCH /admin/categories/:id`, `GET /admin/providers`, `PATCH /admin/providers/:id/status`
