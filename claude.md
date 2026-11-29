# CLAUDE.md

Guidance for AI coding agents working in this repository.
Keep this file short and up to date — it is read at the start of every session.

## Project overview

- E-commerce backend (portfolio project): products, categories, cart, orders, payments, users/auth.
- Planned: AI chatbot for product search & customer support.
- Frontend (separate app): ReactJS — see `/web` (if present).

## Tech stack

- Runtime: Node.js 20 LTS, TypeScript (strict mode)
- Framework: NestJS
- Database: PostgreSQL via TypeORM <!-- or Prisma: update this line -->
- Cache / queue: Redis, BullMQ
- Auth: JWT (access + refresh token), Passport
- Validation: class-validator + class-transformer
- Docs: Swagger (`@nestjs/swagger`) at `/api/docs`
- Tests: Jest (unit), Supertest (e2e)
- Package manager: npm

## Commands

```bash
npm install              # install deps
npm run start:dev        # run in watch mode
npm run build            # compile
npm run lint             # ESLint (must pass)
npm run format           # Prettier
npm run test             # unit tests
npm run test:e2e         # e2e tests
npm run migration:generate -- src/database/migrations/<Name>
npm run migration:run
docker compose up -d     # start Postgres + Redis locally
```

## Folder structure

```
src/
  main.ts
  app.module.ts
  config/              # env config (ConfigModule, validated with Joi/zod)
  common/              # guards, interceptors, filters, decorators, pipes, utils
  database/            # data source, migrations, seeds
  modules/
    auth/
    users/
    products/
    categories/
    cart/
    orders/
    payments/
    <feature>/
      <feature>.module.ts
      <feature>.controller.ts
      <feature>.service.ts
      <feature>.repository.ts   # only if custom queries needed
      dto/                      # create-<feature>.dto.ts, update-<feature>.dto.ts, query-<feature>.dto.ts
      entities/                 # <feature>.entity.ts
      <feature>.service.spec.ts
test/                  # e2e tests
```

## Coding conventions

- One feature = one NestJS module under `src/modules/`. Do not put business logic in controllers.
- Controllers: routing, DTO validation, Swagger decorators only. Services: business logic.
- Every request body/query uses a DTO with `class-validator` decorators. Never accept raw `any`.
- Response shape: `{ data, meta? }` via a global interceptor; errors via the global exception filter.
- Use NestJS built-in exceptions (`NotFoundException`, `BadRequestException`…), never throw plain `Error`.
- Naming: files `kebab-case`, classes `PascalCase`, variables/functions `camelCase`, DB tables `snake_case` plural.
- Money: store as integer (smallest unit, e.g. VND) or `numeric` — never `float`.
- Multi-step writes (create order, deduct stock, create payment) must run in a DB transaction.
- Pagination: `?page=&limit=` with a shared `PaginationQueryDto`; default limit 20, max 100.
- Config via `ConfigService` only; never read `process.env` directly outside `config/`.
- No secrets in code. Add new env vars to `.env.example`.
- Prefer small, focused functions; no new dependency without a clear reason.

## Testing rules

- Every new service method needs unit tests (mock repositories).
- Every new endpoint needs at least one e2e test (happy path + one error case).
- Before finishing a task, run: `npm run lint && npm run test` — fix failures, don't skip tests.

## Workflow for agents

1. For non-trivial tasks, propose a short plan first and wait for approval.
2. Read existing modules (e.g. `products`) and follow the same patterns.
3. Make small, focused changes; don't refactor unrelated code.
4. Schema changes → generate a migration; never use `synchronize: true`.
5. Summarize what changed and anything that still needs manual work.

## Do NOT

- Edit `.env`, existing migrations that have already run, or `package-lock.json` by hand.
- Disable lint rules or TypeScript strict checks to make code compile.
- Commit or push unless explicitly asked.

## Domain notes

- Order status flow: `PENDING → PAID → SHIPPING → COMPLETED`, or `PENDING/PAID → CANCELLED`.
- Stock is reserved when an order is created and released if payment fails/times out.
- Roles: `customer`, `admin`. Admin-only routes use `@Roles('admin')` + `RolesGuard`.
