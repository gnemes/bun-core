# Core - Modular Monolith Starter

## Purpose

Reusable foundation for multiple projects. Provides core functionality (platforms, users, authentication) that can be extended with business-specific logic. Designed as a **modular monolith prepared for microservices extraction** when needed.

## Philosophy

- **Start simple**: One service handles everything initially
- **Stay modular**: Pods are isolated bounded contexts
- **Extract later**: When pain is real (scale, team bottlenecks), extract pods to microservices
- **No premature complexity**: Avoid distributed systems overhead until justified

## Structure

```
services/api/           # Main API service
  src/
    pods/               # Domain modules (bounded contexts)
      user/             # Users pod (future: user-service)
      platform/         # Multi-tenant platforms (future: platform-service)
      auth/             # Authentication (future: auth-service)
      shared/           # Cross-cutting: health, plugins
    infrastructure/     # Technical concerns
      config/           # Environment, settings
      persistence/      # DB connection, migrations
      http/             # Elysia app, serializers, request plugin
      auth/             # JWT sign/verify utilities
      logger/           # Pino logger instance
```

## Runtime & Stack

- **Runtime**: Bun
- **Framework**: Elysia (HTTP) + Drizzle ORM (PostgreSQL)
- **Port**: 3001
- **Package manager**: bun (uses `bun.lock`)

## Scripts

```bash
bun run dev          # Watch mode
bun run start        # Production
bun run db:generate  # Generate Drizzle migration
bun run db:migrate   # Apply migrations
bun run db:push      # Push schema to DB (no migration file)
bun run db:studio    # Drizzle Studio GUI
```

## Docker

```bash
docker compose up    # Starts API + PostgreSQL
```

Services: `core-api` (:3001), `core-db` (PostgreSQL :5432)

## Architecture: Pods (Bounded Contexts)

Each pod is a self-contained domain module that can be extracted to a microservice:

```
src/pods/{entity}/
  {entity}.schema.ts        # Drizzle table definition
  {entity}.types.ts         # TypeScript types
  {entity}.repository.ts    # DB access functions
  {entity}.controller.ts    # Elysia routes
  {entity}.serializer.ts    # JSON:API serializer
  use-cases/                # One file per use case
    create-{entity}.ts
    get-{entity}-by-id.ts
    list-{entity}.ts
  index.ts                  # Barrel: re-exports schema + types ONLY
```

### Pod Isolation Rules (Critical for Future Extraction)

1. **No direct imports between pods** - Use service layer instead:
   ```typescript
   // BAD: Direct coupling
   import { findUserById } from "../user/user.repository";

   // GOOD: Via service abstraction (easy to replace with HTTP later)
   import { userService } from "../../infrastructure/services/user.service";
   ```

2. **Each pod owns its tables** - No shared tables between pods

3. **Relations between pods**:
   - Store foreign IDs as strings/integers, not Drizzle references
   - Resolve relations at the service/controller layer, not DB level
   - This allows pods to live in separate databases later

4. **Shared types go in infrastructure** - Not in pods

### Relations Within a Pod

For 1:N where "N" is NOT an entity (e.g., user_emails):
- Lives inside the same pod
- Use Drizzle `references()` and `relations()`

```
pods/user/
  user.schema.ts
  user-email.schema.ts    # Part of user, not separate entity
```

### Relations Between Pods

For relations between entities in different pods:
- Store only the ID reference
- Resolve via service layer

```typescript
// pods/user/user.schema.ts
export const users = pgTable("users", {
  profileImageId: integer("profile_image_id"), // Just the ID, no reference()
});

// Resolve at service layer
const user = await userRepository.findById(id);
const profileImage = await fileService.findById(user.profileImageId);
```

## Conventions

### Functions over classes
- **Repositories**: exported async functions, NOT classes
- **Use cases**: exported async functions with `Input` interface
- **Controllers**: `export const xController = new Elysia({ prefix })`
- **Serializers**: `export const xSerializer = createSerializer(() => ({...}))`

### Naming
- Directories: singular, kebab-case (`user`, `platform`)
- Files: `{entity}.{layer}.ts` (`user.schema.ts`, `user.repository.ts`)
- Use case files: `verb-entity.ts` (`create-user.ts`, `list-users.ts`)
- Functions: camelCase matching file (`createUser`, `listUsers`)
- Types: `User` (select), `NewUser` (insert)

### Barrel exports
Each pod's `index.ts` exports schema + types only. Repositories and controllers are imported directly.

### JSON:API Serialization
- Use `createSerializer` from `infrastructure/http/serializers/json-api.serializer.ts`
- Attributes in camelCase
- Use `serializeOne()`, `serializeMany()` helpers

### DB Schema Discovery
- `drizzle.config.ts` uses glob `./src/pods/*/index.ts` to auto-discover schemas
- New pods must export their schema from `index.ts`
- Register schema import in `infrastructure/persistence/db.ts`

### Authentication
- JWT-based auth via `authPlugin` in `pods/shared/platform-context.plugin.ts`
- Plugin uses `.resolve()` to validate JWT and inject `userId`, `platformId`, `email` into context
- Public routes: mounted directly on app (e.g., `healthController`, `authController`)
- Protected routes: mounted inside `.group("/api", ...)` with `authPlugin`
- Each protected controller must `.use(authPlugin)` for TypeScript type inference

### Route Structure
```typescript
// app.ts
export const app = new Elysia()
  // Public routes (no auth required)
  .use(healthController)
  .use(authController)
  .use(userPublicController)  // public endpoints from user pod
  // Protected routes (JWT required)
  .group("/api", (app) => app.use(authPlugin).use(userController));
```

### Mixed Public/Private Endpoints in a Pod
When a pod needs both public and private endpoints, split into two controllers:

```
pods/user/
  user.controller.ts         # Private endpoints (uses authPlugin)
  user-public.controller.ts  # Public endpoints (no auth)
```

```typescript
// user.controller.ts (private)
export const userController = new Elysia({ prefix: "/users" })
  .use(authPlugin)
  .get("/", ...)       // GET /api/users - requires auth
  .get("/:id", ...);   // GET /api/users/:id - requires auth

// user-public.controller.ts (public)
export const userPublicController = new Elysia({ prefix: "/users" })
  .get("/:id/profile", ...);  // GET /users/:id/profile - no auth
```

This keeps the separation clear and avoids mixing auth logic within a single controller.

### Request Plugin & Logging
- `requestPlugin` in `infrastructure/http/request.plugin.ts` handles request lifecycle
- Derives `requestId` (UUID) and `requestStartTime` for each request
- Logs every request using **pino** (fast, structured JSON logging)
- Logs include: requestId, method, path, status, duration, protected (true/false)
- For protected routes: also logs userId and platformId
- `requestId` is available in controllers; pass explicitly to use cases if needed
- In development: uses pino-pretty for readable output
- Configure via `LOG_LEVEL` env var (default: "info")

Log output example:
```json
{
  "requestId": "abc-123",
  "method": "GET",
  "path": "/api/users",
  "status": 200,
  "duration": "12ms",
  "protected": true,
  "userId": 1,
  "platformId": "platform-1"
}
```

For custom logging in use cases or repositories:
```typescript
import { logger } from "../../infrastructure/logger";
logger.info({ orderId: 123 }, "Order created");
logger.error({ err }, "Failed to process payment");
```

## When to Extract to Microservices

Signs that a pod should become a separate service:
- Pod needs independent scaling (10x more traffic)
- Different team owns it and deploys are blocking
- Pod needs different tech stack
- Pod has different availability requirements

Extraction steps:
1. Create new service with the pod code
2. Expose API (HTTP/gRPC)
3. Replace local service calls with HTTP client
4. Deploy independently

## Core Pods

### platform
Multi-tenant support. Every entity belongs to a platform.

### user
User management. Depends on platform (via platformId field).

### auth
Authentication: login, register, JWT tokens. Depends on user.
- `POST /auth/login` - Returns JWT token
- `POST /auth/register` - Creates user and returns JWT token
- Passwords hashed with `Bun.password.hash()`
- JWT signed with HS256, configurable via `JWT_SECRET` and `JWT_EXPIRES_IN` env vars

## Extending for a Project

1. Clone/fork this repo
2. Add business-specific pods under `src/pods/`
3. Keep core pods unchanged when possible
4. Override core behavior via composition, not modification
