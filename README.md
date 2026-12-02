# ClientFlow (Project 62)

A CRM: leads, contacts, activities, a sales pipeline and a metrics dashboard. Built
with Java 21 + Spring Boot 3 on the backend and React + TypeScript on the frontend.

**Status:** Phase 1 (backend) and Phase 2 (frontend) are both complete. Phase 3
(final packaging — Excel tracker update + project ZIP) has not started.

## Stack

Backend:
- Java 21, Spring Boot 3.3
- Spring Data JPA + Hibernate, PostgreSQL
- Flyway for schema migrations
- Spring Security + JWT (HS256, via `jjwt`) for stateless authentication
- Bean Validation (`jakarta.validation`)
- springdoc-openapi (Swagger UI) for live API docs
- JUnit 5 + Mockito for tests

Frontend:
- React 18 + TypeScript + Vite
- Tailwind CSS
- React Router
- TanStack Query (server state/caching)
- Axios (centralized client with JWT + error interceptors)
- Recharts (pipeline chart)
- React Hook Form + Zod (forms/validation)
- Vitest + React Testing Library (tests)

## Project layout

```
backend/
  pom.xml
  .env.example
  src/main/java/com/clientflow/
    auth/        registration, login, current-user
    user/        profile retrieval/update
    lead/        lead CRUD, search/filter/pagination, pipeline stage transitions
    contact/     contact CRUD, optional lead association
    activity/    notes/calls/meetings/follow-ups tied to leads & contacts
    dashboard/   aggregate metrics endpoint
    security/    JWT issuing/validation, Spring Security wiring
    config/      CORS, OpenAPI, JPA auditing
    common/      base entity, shared DTOs, global exception handling
  src/main/resources/
    application.yml
    db/migration/      Flyway SQL migrations (V1-V4)
  src/test/java/...     unit + a few integration-style tests
  docs/API.md            full endpoint reference

frontend/
  .env.example
  src/
    api/            axios client + one module per resource (auth, leads, contacts, ...)
    components/      ui/ (Button, Input, Dialog, Table, Badge, ...), layout/, forms/, charts/
    context/         AuthContext (JWT session), ToastContext (notifications)
    hooks/           TanStack Query hooks per resource
    pages/           auth/, dashboard/, leads/, contacts/, activities/, profile/
    routes/          ProtectedRoute, GuestRoute
    lib/             utils, zod validation schemas, error helpers
    test/            Vitest setup + test utilities
```

## Running it locally

### Backend

1. Have PostgreSQL 16 (or close to it) reachable, and Java 21 + Maven installed.
2. Create a database and user, e.g.:
   ```sql
   CREATE USER clientflow WITH PASSWORD 'change-me';
   CREATE DATABASE clientflow OWNER clientflow;
   ```
3. Copy `backend/.env.example` to `backend/.env` (or export the same variables in your
   shell/IDE run configuration) and fill in real values — **`JWT_SECRET` has no
   default and the app will refuse to start without it.**
4. From `backend/`:
   ```bash
   export $(grep -v '^#' .env | xargs)   # or load .env however your tooling prefers
   mvn spring-boot:run
   ```
   Flyway runs the migrations automatically on startup.
5. Swagger UI: `http://localhost:8080/swagger-ui.html`.

### Frontend

1. Node 18+ recommended.
2. From `frontend/`:
   ```bash
   cp .env.example .env
   npm install
   npm run dev
   ```
3. The app runs at `http://localhost:5173` by default (already in the backend's
   `CORS_ALLOWED_ORIGINS` default). It expects the backend at the `VITE_API_BASE_URL`
   set in `.env` (default `http://localhost:8080`).
4. Register a new account from the app (`/register`) — there's no seed user.

## Testing

Backend:
```bash
cd backend
mvn test
```
See `HANDOFF.md` for the current, honest status of backend test execution (the tests
are written, but could not be run in the environment this project was generated in —
run them yourself before relying on them).

Frontend:
```bash
cd frontend
npm install
npm run typecheck   # tsc --noEmit
npm run lint         # eslint
npm run test         # vitest
```
See `HANDOFF.md` for the current, honest status of frontend verification — the same
sandbox network restriction that blocked backend Maven downloads also blocked
`npm install` here, so none of the above have actually been executed yet either. Run
them yourself before relying on the code.

## Security model

- Every lead, contact and activity row has a `user_id` and every repository query used
  by the service layer is scoped by it (`findByIdAndUserId`, `countByUserId`, etc.) -
  there is no endpoint that fetches a record by id alone.
- Passwords are hashed with BCrypt; JWTs are HS256-signed with a secret that must be
  supplied via environment variable.
- CORS origins are configurable (`CORS_ALLOWED_ORIGINS`) and default to the typical
  local React dev server ports.
- The frontend stores the JWT in `localStorage` and attaches it as
  `Authorization: Bearer <token>` on every request except `/auth/register` and
  `/auth/login`; a `401` response clears the session and redirects to `/login`.

See `backend/docs/API.md` for the full endpoint list and `HANDOFF.md` for architecture
details and what Phase 3 needs.
