# Home Service Marketplace — Folder Structure

> **Status:** Planning Phase (Pre-Implementation)  
> **Design Principle:** Separate frontend, backend, database, authentication, feature modules, shared UI components, and utilities cleanly so modifying one feature never leaks into unrelated code.

---

## 1. Repository Tree

```text
home-service-marketplace/
├── PROJECT_PLAN.md                 # SRS analysis, MVP scope, stack, dev rules, SRS gaps
├── ARCHITECTURE.md                 # System design, layers, data model, state machine, API spec
├── MILESTONES.md                   # Milestones M0–M5, dependencies, testing strategy
├── FOLDER_STRUCTURE.md             # This directory layout & file placement guide
├── README.md                       # Setup, scripts, environment variables (created in M0)
├── .gitignore
│
├── client/                         # FRONTEND (React + Vite + TypeScript + Tailwind)
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── src/
│       ├── main.tsx                # App entry point
│       ├── App.tsx                 # Top-level router & context providers
│       ├── index.css               # Tailwind imports & base accessible styles
│       │
│       ├── components/             # SHARED UI & LAYOUT (feature-agnostic)
│       │   ├── ui/                 # Reusable primitives (Button, Input, Select, Card,
│       │   │                       #   StatusBadge, ConfirmModal, Alert, StarRating, Spinner)
│       │   └── layout/             # Navbar, MobileMenu, PageContainer, Footer
│       │
│       ├── context/                # Global client state
│       │   └── AuthContext.tsx     # Session user state, login/register/logout actions
│       │
│       ├── routes/                 # Route guards & router configuration
│       │   ├── ProtectedRoute.tsx  # Requires authenticated user
│       │   └── RoleGuard.tsx       # Enforces CUSTOMER / PROVIDER / ADMIN UI access
│       │
│       ├── services/               # Typed HTTP adapters (ONLY layer talking to backend)
│       │   ├── httpClient.ts       # Fetch/Axios wrapper, auth header, error normalization
│       │   ├── auth.api.ts
│       │   ├── categories.api.ts
│       │   ├── providers.api.ts
│       │   ├── requests.api.ts
│       │   ├── reviews.api.ts
│       │   └── admin.api.ts        # Milestone 5 (optional)
│       │
│       ├── types/                  # Shared TypeScript interfaces / DTOs for API responses
│       │   ├── auth.types.ts
│       │   ├── category.types.ts
│       │   ├── provider.types.ts
│       │   ├── request.types.ts
│       │   └── review.types.ts
│       │
│       ├── utils/                  # Pure frontend helpers (date formatting, rating helpers)
│       │   └── formatters.ts
│       │
│       └── features/               # INDEPENDENT FEATURE MODULES (vertical UI slices)
│           ├── auth/
│           │   ├── pages/          # LoginPage.tsx, RegisterPage.tsx
│           │   └── components/     # RoleSelector.tsx, AuthFormCard.tsx
│           ├── categories/
│           │   └── components/     # CategoryGrid.tsx, CategoryCard.tsx
│           ├── providers/
│           │   ├── pages/          # ProviderSearchPage.tsx, ProviderDetailPage.tsx,
│           │   │                   #   ProviderProfilePage.tsx
│           │   └── components/     # ProviderCard.tsx, ProviderFilters.tsx,
│           │                       #   ProviderProfileForm.tsx
│           ├── requests/
│           │   ├── pages/          # CustomerRequestsPage.tsx, ProviderRequestsPage.tsx
│           │   └── components/     # RequestFormModal.tsx, RequestCard.tsx,
│           │                       #   RequestActionButtons.tsx
│           ├── reviews/
│           │   └── components/     # ReviewFormModal.tsx, ReviewList.tsx, ReviewCard.tsx
│           └── admin/              # Milestone 5 (optional, removable)
│               ├── pages/          # AdminDashboardPage.tsx
│               └── components/     # CategoryManager.tsx, ListingModerationTable.tsx
│
└── server/                         # BACKEND (Node.js + Express + TypeScript + Prisma)
    ├── package.json
    ├── tsconfig.json
    ├── vitest.config.ts
    ├── .env.example
    │
    ├── prisma/                     # DATABASE LAYER (Schema, Migrations, Seed)
    │   ├── schema.prisma           # Users, ServiceCategories, ProviderProfiles, Requests, Reviews
    │   ├── migrations/             # Versioned SQL migrations
    │   └── seed.ts                 # Idempotent seed for 6 categories (+ dev/admin accounts)
    │
    ├── src/
    │   ├── index.ts                # Server startup & graceful shutdown
    │   ├── app.ts                  # Express app assembly, global middleware & route mounting
    │   │
    │   ├── config/                 # Environment validation & constants
    │   │   ├── env.ts              # Validated env vars (PORT, DATABASE_URL, JWT_SECRET)
    │   │   └── prisma.ts           # Singleton PrismaClient instance
    │   │
    │   ├── middleware/             # Cross-cutting HTTP middleware
    │   │   ├── authenticate.ts     # JWT verification -> attaches req.user
    │   │   ├── requireRole.ts      # Role-based access guard (FR-02)
    │   │   ├── validate.ts         # Zod validation middleware (FR-12)
    │   │   └── errorHandler.ts     # Global error-to-JSON translator
    │   │
    │   ├── utils/                  # Shared backend helpers
    │   │   ├── errors.ts           # AppError, BadRequestError, UnauthorizedError,
    │   │   │                       #   ForbiddenError, NotFoundError, ConflictError
    │   │   ├── response.ts         # Standardized { success, message, data } helper
    │   │   ├── password.ts         # bcryptjs hash & compare wrappers (NFR-04)
    │   │   └── jwt.ts              # Token sign & verify helpers
    │   │
    │   └── modules/                # BACKEND FEATURE MODULES (Routes -> Controller -> Service -> Repo)
    │       ├── auth/
    │       │   ├── auth.schema.ts
    │       │   ├── auth.types.ts
    │       │   ├── auth.repository.ts
    │       │   ├── auth.service.ts
    │       │   ├── auth.controller.ts
    │       │   └── auth.routes.ts
    │       ├── categories/
    │       │   ├── categories.schema.ts
    │       │   ├── categories.repository.ts
    │       │   ├── categories.service.ts
    │       │   ├── categories.controller.ts
    │       │   └── categories.routes.ts
    │       ├── providers/
    │       │   ├── providers.schema.ts
    │       │   ├── providers.types.ts
    │       │   ├── providers.repository.ts
    │       │   ├── providers.service.ts
    │       │   ├── providers.controller.ts
    │       │   └── providers.routes.ts
    │       ├── requests/
    │       │   ├── requests.schema.ts
    │       │   ├── requests.types.ts       # Includes status transition map
    │       │   ├── requests.repository.ts
    │       │   ├── requests.service.ts     # State machine + ownership + privacy rules
    │       │   ├── requests.controller.ts
    │       │   └── requests.routes.ts
    │       ├── reviews/
    │       │   ├── reviews.schema.ts
    │       │   ├── reviews.repository.ts
    │       │   ├── reviews.service.ts      # Enforces COMPLETED request & 1-review rule
    │       │   ├── reviews.controller.ts
    │       │   └── reviews.routes.ts
    │       └── admin/                      # Milestone 5 (optional FR-11)
    │           ├── admin.schema.ts
    │           ├── admin.service.ts
    │           ├── admin.controller.ts
    │           └── admin.routes.ts
    │
    └── tests/                      # BACKEND TEST SUITE
        ├── helpers/                # Test DB setup/reset & auth header helpers
        ├── unit/                   # Service, state-machine, schema & utility unit tests
        └── integration/            # Supertest HTTP integration tests per module
```

---

## 2. File Placement Rules

| If you are adding or modifying... | Place it in... | Do NOT place it in... |
| :--- | :--- | :--- |
| A reusable button, modal, input, or status badge | `client/src/components/ui/` | Inside a single feature folder |
| Login/Register pages or auth UI components | `client/src/features/auth/` | `client/src/components/` or `features/providers/` |
| HTTP calls to the backend | `client/src/services/*.api.ts` | Directly inside React page/component files |
| Request validation rules | `server/src/modules/<mod>/<mod>.schema.ts` | Inside controllers or services |
| Business logic, status transitions, privacy filtering | `server/src/modules/<mod>/<mod>.service.ts` | Inside routes, controllers, or frontend components |
| Database queries (Prisma calls) | `server/src/modules/<mod>/<mod>.repository.ts` | Inside services or controllers |
| Auth / Role / Error middleware | `server/src/middleware/` | Duplicated inside individual module routes |
| Database schema or seed data | `server/prisma/` | Application source folders |
