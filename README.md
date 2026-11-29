# Home Service Marketplace

A responsive full-stack web application connecting local customers with home-service providers (plumbers, electricians, carpenters, painters, cleaners, and repair technicians).

> **Current Status:** Milestone 4 Completed — MVP Complete (Auth & Password Reset + Categories & Providers + Service Requests + Ratings & Reviews)

## Planning & Architecture Docs

- [PROJECT_PLAN.md](./PROJECT_PLAN.md) — SRS analysis, MVP scope, tech stack, development rules, and SRS gap resolutions.
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Modular client-server design, data model, state machine, security/privacy, and API contract.
- [MILESTONES.md](./MILESTONES.md) — Milestone roadmap (M0–M5) and testing strategy.
- [FOLDER_STRUCTURE.md](./FOLDER_STRUCTURE.md) — Directory layout and file placement rules.

## Prerequisites

- **Node.js** >= 20 LTS (verified on v24.15.0)
- **npm** >= 10

## Environment Setup

1. Copy environment templates:
   - `server/.env.example` -> `server/.env`
   - `client/.env.example` -> `client/.env`

2. Backend variables (`server/.env`):
   - `NODE_ENV=development`
   - `PORT=5000`
   - `DATABASE_URL="file:./dev.db"`
   - `CLIENT_ORIGIN="http://localhost:5173"`
   - `JWT_SECRET="replace-with-a-strong-random-secret-at-least-32-chars"`
   - `JWT_EXPIRES_IN="7d"`
   - `RESEND_API_KEY="re_replace_with_your_resend_api_key"` *(required only for Forgot Password email delivery)*
   - `EMAIL_FROM="Home Service Marketplace <no-reply@yourdomain.com>"` *(verified Resend sender)*
   - `PASSWORD_RESET_TTL_MINUTES=30`

3. Frontend variables (`client/.env`):
   - `VITE_API_BASE_URL=/api/v1`

## Installation & Database Initialization

```bash
# Backend setup
cd server
npm install
npx prisma migrate dev
npm run db:seed

# Frontend setup
cd ../client
npm install
```

## Running Locally

Start both servers in separate terminals:

```bash
# Terminal 1: Backend API (http://localhost:5000)
cd server
npm run dev

# Terminal 2: Frontend App (http://localhost:5173)
cd client
npm run dev
```

Health check endpoint: `GET http://localhost:5000/api/v1/health`

## Running Tests & Type Checks

```bash
# Backend tests & typecheck
cd server
npm test
npm run typecheck

# Frontend tests & typecheck
cd client
npm test
npm run typecheck
```
