# Design Decisions

## Decision: Use pnpm Monorepo Without Turborepo

**Context:** The assignment needs frontend and backend in one repository, but tooling complexity should stay low.

**Options Considered:**
- Option A: Separate repositories for frontend and backend
- Option B: pnpm workspace monorepo without Turborepo

**Choice:** Option B (pnpm workspace monorepo)

**Why:** It keeps setup and scripts simple while still enabling shared code and one installation flow. This is easier for reviewers to run locally.

## Decision: Use MVC for Backend Structure

**Context:** API logic includes validation, pricing, checkout transaction logic, and admin operations.

**Options Considered:**
- Option A: Put all logic directly inside route handlers
- Option B: MVC with controllers, services, and repositories

**Choice:** Option B (MVC)

**Why:** This improves readability, isolates business logic in services, and makes data access reusable and testable through repositories.

## Decision: Use PostgreSQL + Prisma Instead of In-Memory Store

**Context:** The assignment allows in-memory storage, but we wanted production-style behavior and persistence.

**Options Considered:**
- Option A: In-memory JavaScript objects
- Option B: PostgreSQL with Prisma ORM

**Choice:** Option B (PostgreSQL + Prisma)

**Why:** It demonstrates relational design, transaction support, and realistic backend implementation. Trade-off is additional setup cost.

## Decision: Use Integer Cents for Money Values

**Context:** Cart totals, discounts, and revenue calculations must be consistent and safe.

**Options Considered:**
- Option A: Floating-point numbers for currency
- Option B: Integer cents for all stored/calculated amounts

**Choice:** Option B (integer cents)

**Why:** It avoids floating-point rounding issues and keeps aggregate calculations deterministic.

## Decision: Keep Checkout Transactional

**Context:** Checkout writes to multiple tables (`Order`, `OrderItem`, `Cart`, `DiscountCode`).

**Options Considered:**
- Option A: Sequential non-transactional writes
- Option B: Single database transaction for checkout

**Choice:** Option B (single transaction)

**Why:** It prevents partial order creation and ensures cart status and discount usage stay consistent when failures happen.

## Decision: Make Discount Consumption Race-Safe

**Context:** Two parallel checkout attempts could try to consume the same discount code.

**Options Considered:**
- Option A: Read discount, then update without write guard
- Option B: Guarded `updateMany` that only succeeds if code is still ACTIVE and unused

**Choice:** Option B (guarded update)

**Why:** This prevents double-use of a discount code under concurrency and returns a clear conflict error if already consumed.
