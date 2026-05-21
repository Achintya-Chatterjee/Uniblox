# Uniblox Ecommerce Assignment

Full-stack ecommerce implementation with a pnpm monorepo.

## Tech Stack

- Frontend: React + Vite + TailwindCSS + TanStack Query
- Backend: Node.js + Express + Prisma (MVC architecture)
- Database: PostgreSQL (Docker)
- Package manager: pnpm workspaces

## Monorepo Structure

```txt
Uniblox/
  apps/
    api/                 # Express API (MVC)
    web/                 # React frontend
  packages/
    shared/              # Shared TypeScript API contracts
  docker/
    docker-compose.yml   # Postgres service
  DECISIONS.md
  README.md
```

## Features Implemented

- Add item to cart API
- Get cart API
- Checkout API with discount validation
- Admin API to generate discount code for eligible nth order
- Admin API for purchased items, revenue, discount code stats
- Frontend pages for products, cart, checkout, and admin actions
- Unit tests for core business logic (money and reward eligibility)

## API Endpoints

Base URL: `http://localhost:4000/api/v1`

- `GET /products`
- `POST /cart/items`
- `GET /cart/:cartId`
- `POST /checkout`
- `POST /admin/discounts/generate`
- `GET /admin/stats`

## Local Setup

1. Install dependencies

```bash
pnpm install
```

2. Create env file

```bash
cp .env.example .env
cp .env apps/api/.env
```

3. Start PostgreSQL

```bash
docker compose -f docker/docker-compose.yml up -d
```

4. Generate Prisma client

```bash
pnpm db:generate
```

5. Create schema and seed data

```bash
pnpm db:migrate
pnpm db:seed
```

6. Start backend and frontend

```bash
pnpm dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

## Test and Build

```bash
pnpm typecheck
pnpm test
pnpm build
```

## Discount Rule

- Every `n`th completed order is eligible for reward coupon (`n` configured by `DISCOUNT_NTH_ORDER`)
- Coupon percentage is configured by `DISCOUNT_PERCENT`
- Discount codes are generated through admin API only when order eligibility condition is satisfied

## Notes

- Monetary values are stored in integer cents to avoid floating-point errors.
- Checkout is wrapped in a database transaction for consistency.
- Discount code consumption is race-safe (`updateMany` guard) to prevent double-use.
