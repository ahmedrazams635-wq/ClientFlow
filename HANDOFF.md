# HANDOFF - ClientFlow Phase 1 (Backend)

## Status in one line

Complete backend source, migrations and tests were written for all 7 required modules.
**Compilation and test execution could NOT be performed in the sandbox this was built
in** (details below) - the database schema itself *was* verified directly against a
real PostgreSQL 16 instance. Run `mvn clean verify` yourself before treating this as
production-ready.

## Why tests were not run (read this first)

The build environment used to generate this project has Java 21 and Maven 3.9
installed, but its outbound network access is restricted to a small allowlist (GitHub,
npm, PyPI, crates, Go modules, a couple of Anthropic hosts) that does **not** include
Maven Central (`repo.maven.apache.org`), and there was no pre-populated local `~/.m2`
cache. Every attempt to resolve a dependency (including the parent POM,
`spring-boot-starter-parent`) failed with a 403 from the network egress proxy. Without
any dependency available, `mvn compile` / `mvn test` cannot do anything in that
environment - not "tests failed", literally no classpath could be assembled.

What **was** verified in that same environment, directly, without Maven: the four
Flyway migration scripts (`V1`-`V4`) were run end-to-end against a real local
PostgreSQL 16 server (created, migrated, had rows inserted across all four tables with
their foreign keys, and had both a `CHECK` constraint and the unique email index
confirmed to reject bad data) and then dropped. So the schema itself is solid; what's
unverified is the Java compiling against it.

**What you need to do:** run `mvn clean verify` (or `mvn clean test`) from `backend/`
on a machine with normal internet access. If anything fails to compile, it's most
likely a small, mechanical issue (an import, a Lombok-generated method name) - the
code was written carefully and reviewed by hand (package/class-name/brace-balance
checks were scripted over every file), but it has not been compiled by a real Java
compiler.

## Architecture

Package-by-domain, not package-by-layer: `auth`, `user`, `lead`, `contact`,
`activity`, `dashboard` each contain their own entity/repository/service/controller/DTOs,
alongside shared `config`, `security` and `common` packages. See `README.md` for the
full tree.

Request flow: `JwtAuthenticationFilter` (reads `Authorization: Bearer`, validates via
`JwtService`, populates `SecurityContext` with a `UserPrincipal`) -> Spring Security
(`SecurityConfig`, stateless, only `/auth/**` + Swagger + `/actuator/health` are
public) -> `@RestController` -> `@Service` (every service resolves "who is calling"
through `CurrentUserProvider` and scopes every repository call to that user id) ->
Spring Data JPA repository -> PostgreSQL. Errors of every kind are funneled through
`GlobalExceptionHandler` into one consistent JSON error shape.

## Implemented endpoints

Full reference with request/response bodies: `backend/docs/API.md`. Summary:

- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`
- `GET/PUT /api/v1/users/me`
- `POST/GET/PUT/PATCH(status)/DELETE /api/v1/leads[/{id}]` (+ `status`, `priority`,
  `search`, pagination query params on the list endpoint)
- `POST/GET/PUT/DELETE /api/v1/contacts[/{id}]` (+ `leadId`, `search`, pagination)
- `POST/GET/PUT/DELETE /api/v1/activities[/{id}]` (+ `leadId`, `contactId`, `type`, pagination)
- `GET /api/v1/dashboard/summary`

## Database schema

Four Flyway migrations in `backend/src/main/resources/db/migration/`:

- `V1__create_users_table.sql` - `users` (unique case-insensitive email, role/active flags)
- `V2__create_leads_table.sql` - `leads` (FK to `users`, status/priority `CHECK`
  constraints, indexes on `user_id`, `(user_id, status)`, `(user_id, priority)`,
  `(user_id, created_at)`)
- `V3__create_contacts_table.sql` - `contacts` (FK to `users`, optional FK to `leads`
  with `ON DELETE SET NULL`)
- `V4__create_activities_table.sql` - `activities` (FK to `users`, optional FKs to
  `leads`/`contacts` with `ON DELETE CASCADE`, type `CHECK` constraint, index on
  `(user_id, activity_date DESC)` for the dashboard's "recent activities")

Hibernate is set to `ddl-auto: validate` - it never generates or alters schema;
Flyway is the single source of truth.

## Configuration

Everything secret or environment-specific comes from env vars (see
`backend/.env.example`): `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` (no
default - app refuses to start without it), `JWT_EXPIRATION_MINUTES`,
`CORS_ALLOWED_ORIGINS`, `SERVER_PORT`, log levels. `application.yml` reads all of
these with `${VAR:default}` syntax except `JWT_SECRET`, which is deliberately
required.

## Tests written (not executed - see above)

- `JwtServiceTest` - pure unit test, no Spring context: token issuance, validity,
  wrong-user rejection, expiry, garbage-token handling.
- `AuthServiceTest` - register (success + duplicate email), login (success + bad
  credentials), current-user lookup. Mockito-based.
- `LeadServiceTest` - create with defaults, not-found on cross-user access, valid
  stage transitions, **rejected transitions once a lead is `WON`/`LOST`**, same-status
  no-op, search/pagination wrapping, delete-scoped-to-owner.
- `ContactServiceTest` - create with/without a lead, **rejecting a lead id that
  belongs to another user**, not-found on cross-user access, delete-scoped-to-owner.
- `ActivityServiceTest` - create linked to an owned lead, rejecting an unowned lead,
  not-found on cross-user access, delete-scoped-to-owner.
- `DashboardServiceTest` - conversion-rate math (including the zero-leads edge case),
  pipeline distribution always including all six stages with zero-fill.
- `UserServiceTest` - profile read/update, not-found if the user vanished.
- `AuthControllerValidationTest` - `@WebMvcTest` slice proving Bean Validation on
  `/auth/register` returns field-level `400` errors (security autoconfiguration
  excluded so it's a pure web-layer test).
- `LeadRepositoryIsolationTest` - `@DataJpaTest` against H2: proves
  `findByIdAndUserId` and `countByUserId` are actually scoped per user at the query
  layer, not just by convention in the service code.
- `ClientFlowIntegrationTest` - full-context `@SpringBootTest` + `MockMvc` against H2:
  register -> reject an unauthenticated call -> create a lead -> read the dashboard ->
  register a second user and confirm they see zero leads (the end-to-end user-isolation
  check).

Test-only config: `src/test/resources/application-test.yml` points the `test` Spring
profile at an in-memory H2 database in PostgreSQL compatibility mode, with Flyway
disabled and Hibernate set to `create-drop` (so tests don't depend on the Postgres-only
SQL in the migrations - those were validated separately and directly, see above).

## Commands to run (once you have network access)

```bash
cd backend
mvn clean test              # unit + the H2-backed tests above
mvn spring-boot:run          # requires a real Postgres + the env vars in .env.example
```

## Explicitly out of scope for Phase 1 (per the brief)

- React frontend - not built in Phase 1 (see Phase 2 below).
- Excel portfolio tracker update and the final project ZIP - these belong to Phase 3
  and were intentionally left untouched.

---

# HANDOFF - ClientFlow Phase 2 (Frontend)

## Status in one line

A complete React + TypeScript frontend was built against the documented backend API,
covering every page in the Phase 2 brief (auth, dashboard, leads, lead detail,
contacts, activities, profile). **It has not been built, type-checked, linted, or
test-run** in the environment this was generated in, for the same class of reason as
Phase 1: see below. The code was written carefully by hand and reviewed for
consistency, but treat it as unverified until you run the commands in "What you need
to do" yourself.

## Why the frontend could not be verified here (read this first)

This sandbox's Bash tool has outbound network access disabled for this account (no
allowlist at all — `npm view`, `npm install`, etc. fail immediately with
`ENOTFOUND registry.npmjs.org`). That was confirmed with a single `npm view vite
version` check rather than retried repeatedly. Because of that:

- `npm install` was never run, so there is no `node_modules/` and the frontend has
  never actually been bundled by Vite.
- `npm run typecheck` (`tsc -b --noEmit`), `npm run lint` (ESLint), and `npm run test`
  (Vitest) could not be executed either, since all three need the installed
  dependency tree (TypeScript, ESLint plugins, Vitest/jsdom/RTL).
- The code was instead checked by hand: every `@/...` import was cross-referenced
  against the files actually created (confirmed to all resolve), and every source file
  was scanned for brace/paren balance as a cheap syntax sanity check. Neither of those
  catches a type error or a logic bug the way `tsc`/`vitest` would.

**What you need to do**, from `frontend/`:
```bash
cp .env.example .env
npm install
npm run typecheck
npm run lint
npm run test
npm run dev    # then exercise the app against a running backend
```
Fix anything that surfaces — most likely candidates, if anything: a react-hook-form
generic/zod-resolver type mismatch, or an unused-import lint warning.

## A second, more important unverified assumption: response DTO shapes

`backend/docs/API.md` documents every request body exactly, and documents the
`PageResponse`, `DashboardSummaryResponse` and error envelopes exactly. It does **not**
print the full JSON shape returned by the Lead/Contact/Activity/User **GET**
endpoints. Per the token-saving rules for this task, the brief asked not to rescan or
reread the entire backend — and separately, the device bridge used to reach this
project's files on your computer refuses to stage anything nested more than 7 folders
below the connected folder, which ruled out opening the actual response DTO files
(`LeadResponse.java`, `ContactResponse.java`, `ActivityResponse.java`,
`UserProfileResponse.java`, `AuthResponse.java`, `CurrentUserResponse.java` all sit 9-10
folders deep under `backend/src/main/java/com/clientflow/...`).

So the response shapes in `frontend/src/api/types.ts` were **inferred**, not read from
source: `id` + every documented request field + `createdAt`/`updatedAt`, which is the
most common pattern for this kind of API and matches the one place a full response
*is* documented (`DashboardSummaryResponse`). If the real DTOs differ - a renamed
field, a nested object instead of a flat `leadId`, extra/missing timestamps - every
page will break on that resource, but the fix is contained: adjust the relevant
interface in `frontend/src/api/types.ts` and, if needed, the one or two lines in each
page that read that field. No other file needs to change. Recommended first step once
you have network access: run the backend, hit each GET endpoint once (or open
`/swagger-ui.html`), and diff the real JSON against `types.ts`.

## Frontend architecture

```
frontend/src/
  api/
    client.ts       axios instance; attaches `Authorization: Bearer <token>` from
                    localStorage on every request; on a 401 clears the token and
                    calls back into AuthContext so the app redirects to /login;
                    normalizes every failure into an ApiError(message, status,
                    fieldErrors) so callers never touch raw axios/backend shapes
    types.ts        all TypeScript types/enums mirroring docs/API.md (see caveat above)
    auth.ts / users.ts / leads.ts / contacts.ts / activities.ts / dashboard.ts
                    one thin module per resource, all built on the shared client
  context/
    AuthContext.tsx   session state (current user, login/register/logout), restores
                      the session on reload via GET /auth/me if a token is stored
    ToastContext.tsx  success/error/info toast notifications (auto-dismiss, dismissible)
  hooks/            one TanStack Query hook module per resource (list/get query hooks
                    + create/update/delete mutation hooks that invalidate the right
                    query keys, including the dashboard whenever a lead/contact/
                    activity changes, so KPIs stay live)
  components/
    ui/             Button, Input/Textarea/Select, Badge (+ status/priority/activity-
                     type variants, always label + color, never color alone), Card,
                     Dialog (focus-trapped, Escape-to-close, portal-rendered),
                     ConfirmDialog, Table, Pagination, Spinner, EmptyState, Toaster
    layout/          Sidebar (responsive, slide-over on mobile), Header (user menu +
                     logout), AppLayout (wraps all protected routes)
    forms/           LeadForm, ContactForm, ActivityForm — all React Hook Form + Zod,
                     shared between the "create" dialog and the "edit" dialog on each
                     list page
    charts/          PipelineChart — Recharts bar chart of the 6 lead stages, built
                     per the project's dataviz guidance (fixed categorical color order,
                     legend, accessible tooltip, labeled axes)
    dashboard/       KpiCard
  pages/            auth/ (Login, Register), dashboard/, leads/ (list + detail),
                    contacts/, activities/, profile/, NotFoundPage
  routes/           ProtectedRoute (redirects unauthenticated users to /login,
                    preserving the originally requested path), GuestRoute (keeps a
                    logged-in user off /login and /register)
  lib/              utils.ts (formatting helpers), validation.ts (all Zod schemas),
                    errors.ts (ApiError -> user-facing message)
  test/             Vitest setup + a renderWithProviders test helper
```

## Routes

| Path | Page | Access |
|---|---|---|
| `/login` | Login | guest only |
| `/register` | Register | guest only |
| `/` | Dashboard (KPIs, pipeline chart, recent activity) | protected |
| `/leads` | Leads list (search, status/priority filters, pagination, create/edit/delete) | protected |
| `/leads/:id` | Lead detail (info, stage-transition control, linked contacts, activity history, add contact/activity) | protected |
| `/contacts` | Contacts list (search, pagination, create/edit/delete, link to lead) | protected |
| `/activities` | Activities list (type filter, pagination, create/delete) | protected |
| `/profile` | View/update the authenticated user's profile | protected |
| `/404`, `*` | Not found | public |

## API integration

- **Base URL**: `VITE_API_BASE_URL` (default `http://localhost:8080`) +
  `VITE_API_VERSION_PATH` (default `/api/v1`), both overridable via `frontend/.env`
  (see `.env.example`).
- **Auth**: the JWT from `POST /auth/register` / `POST /auth/login` is stored in
  `localStorage` and attached as `Authorization: Bearer <token>` by an axios request
  interceptor on every call. A `401` response (expired/invalid token) is caught by a
  response interceptor, which clears the stored token and notifies `AuthContext`,
  which drops the in-memory user — `ProtectedRoute` then redirects to `/login` on the
  next render. There is no refresh-token flow, matching Phase 1 (`HANDOFF.md`
  Phase 1 section: "the frontend should treat a 401 as log in again").
- **Pagination**: every list hook passes `page` (0-based), `size`, and `sort` straight
  through as query params and reads back the documented `PageResponse` envelope
  (`content`, `page`, `size`, `totalElements`, `totalPages`, `first`, `last`).
- **Errors**: every non-2xx response is normalized into one `ApiError` shape
  (`message`, `status`, `fieldErrors`) by the axios client, so every page/form shows
  the backend's actual `message` (or a sensible fallback if the backend is
  unreachable) without per-endpoint special-casing.
- **Stage transitions**: the lead detail page's stage control calls
  `PATCH /leads/{id}/status` (not the full `PUT`), and disables itself once a lead is
  `WON`/`LOST`, matching the documented terminal-state rule.
- **No backend contracts were changed.** No DTOs, validation rules, or endpoints in
  `backend/` were modified to make the frontend simpler.

## Configuration

`frontend/.env.example`:
```
VITE_API_BASE_URL=http://localhost:8080
VITE_API_VERSION_PATH=/api/v1
```
Copy to `.env` and adjust for a non-local backend. CORS for `http://localhost:5173`
(Vite's default port) is already in the backend's default `CORS_ALLOWED_ORIGINS`.

## Test results

**Not run** — see "Why the frontend could not be verified here" above. Tests were
written for the areas requested in the brief:

- `pages/auth/__tests__/LoginPage.test.tsx` - empty-form validation, invalid-email
  validation, successful submission calls the login API with the right payload, and a
  failed login surfaces the backend's error message.
- `pages/auth/__tests__/RegisterPage.test.tsx` - short-password rejection,
  mismatched-password rejection, successful submission calls the register API with
  the right payload.
- `routes/__tests__/ProtectedRoute.test.tsx` - an unauthenticated visitor to a
  protected route is redirected to `/login`.
- `components/layout/__tests__/Sidebar.test.tsx` - every main CRM section has a working
  nav link (navigation coverage).
- `components/forms/__tests__/LeadForm.test.tsx` - required-field validation, a valid
  submission calls `onSubmit` with the expected values, and the status field disables
  itself for a closed (`WON`/`LOST`) lead.
- `components/ui/__tests__/Badge.test.tsx` - every status/priority/activity-type badge
  renders a readable text label (never color alone).

Run `npm run test` once dependencies are installed; if anything fails, it is most
likely a minor API mismatch between a mocked module and the real one (e.g.
`@/api/auth`'s mocked shape) rather than a logic bug, since the components themselves
were written straightforwardly against the hooks/API layer.

## Phase 3 integration requirements

1. **Install and verify first.** Run the "What you need to do" commands above (both
   backend `mvn clean verify` and frontend `npm install && npm run typecheck && npm
   run lint && npm run test`) before anything else — neither half of this project has
   been compiled/run yet.
2. **Confirm the response DTO shapes** (see the dedicated section above) against the
   real backend before trusting any page that reads a Lead/Contact/Activity/User GET
   response. This is the single highest-risk item in this handoff.
3. **End-to-end smoke test**: run the backend (`mvn spring-boot:run` with a real
   Postgres) and the frontend (`npm run dev`) together, then manually: register ->
   log in -> create a lead -> move it through pipeline stages -> add a contact and an
   activity to it -> check the dashboard reflects the new counts -> log out -> confirm
   `/` redirects to `/login`.
4. **Production build**: `npm run build` (not yet run here either) to confirm the
   TypeScript project builds cleanly and to produce the `dist/` bundle Phase 3 would
   package.
5. Phase 3's own stated scope - the Excel portfolio tracker update and the final
   project ZIP - was intentionally left untouched here, per this task's instructions.

---

# HANDOFF - ClientFlow Phase 3 (Integration, Verification, Final Delivery)

## Status in one line

**Not independently verified end-to-end.** This phase could not execute any build,
test, or run command — see "Why" below. Static review of everything reachable found
no integration red flags, but `mvn clean test`, `npm install`/`typecheck`/`lint`/
`test`/`build`, and an actual running backend+frontend smoke test were **not**
performed. Treat this project the same way Phases 1 and 2 left it: carefully written,
internally consistent, but not yet compiled or run by a real toolchain. Run the
commands in "What you need to do" yourself before calling this production-ready.

## Why nothing could be executed (read this first)

Two separate environments were available to this phase, and both were blocked:

1. **This session's own Linux sandbox**: outbound network access for the Bash tool is
   disabled for this account, so `npm install` fails immediately with
   `ENOTFOUND registry.npmjs.org` and a Maven build would fail the same way Phase 1
   described (no Maven Central access, no pre-populated `~/.m2`).
2. **The user's own computer** (reachable only through a file-bridge, no execution
   shell): there is no `device_bash`-equivalent tool in this session, and the
   offered alternative — full computer-use (screen control) to drive a terminal —
   was declined. Without one of those two, no command can actually run on that
   machine from here.

Additionally, the file bridge to the user's computer refuses to read (stage) any file
more than 7 folders below the connected folder. Because the backend's package path
(`backend/src/main/java/com/clientflow/...`) alone adds 8-9 folders, **every single
backend Java source file was unreachable this phase** — not just the DTOs Phase 2
flagged. The backend could not be read, compiled, or run at all in Phase 3.

## What *was* done this phase

- Re-read `HANDOFF.md`, `README.md`, `backend/docs/API.md`, and `frontend/src/api/types.ts`
  (per the token-saving brief - no full rescan of the codebase).
- Confirmed every documented request body in `API.md` matches `types.ts` exactly
  (`LeadRequest`, `ContactRequest`, `ActivityRequest`, `PageResponse`,
  `ApiErrorResponse`, `DashboardSummaryResponse`) - no mismatches found in the parts of
  the contract that are fully documented.
- **The Phase 2 response-shape risk (`LeadResponse`/`ContactResponse`/
  `ActivityResponse`/`UserProfileResponse`/`AuthResponse`/`CurrentUserResponse` fields
  were inferred, never read from the real DTOs) is still unresolved** - the DTO files
  remain unreachable for the depth reason above. This is the single highest-risk open
  item; it was not possible to close it this phase.
- Pulled the entire `frontend/` tree into a local sandbox and ran real, in-process
  checks beyond visual inspection (since `npm install` itself was blocked):
  - Brace/paren balance across all 61 TS/TSX files: no imbalances.
  - Every `@/...` import resolved against an actual file on disk (including test
    files): no missing imports.
  - `tsconfig.app.json` and `vite.config.ts` alias configs (`@/* -> src/*`) match.
  - Scanned for `TODO`/`FIXME`/placeholder/mock/fake-data markers: none found outside
    legitimate `placeholder=` JSX attributes.
  - Read `api/client.ts` end-to-end: JWT attach/401-clear/ApiError normalization
    matches what Phase 2 documented.
- Verified `backend/.env.example`, `frontend/.env.example`, both `.gitignore` files,
  and `application.yml`: no real secrets present, `JWT_SECRET` still has no default,
  `.env` is gitignored in both halves.
- Added `backend/Dockerfile` (Maven multi-stage), `frontend/Dockerfile` (Node build +
  nginx), `frontend/nginx.conf` (SPA fallback routing), a root `docker-compose.yml`
  wiring Postgres + backend + frontend together, and a root `.env.example` for the
  compose file's `JWT_SECRET`. **None of these were built or run** (no Docker daemon
  available here) - validate with `docker compose build` and `docker compose up`
  yourself.

## What you need to do (unchanged from Phase 1/2, still outstanding)

```bash
# Backend
cd backend
cp .env.example .env   # fill in a real JWT_SECRET
mvn clean test
mvn spring-boot:run    # needs a real Postgres; see docker-compose.yml for one

# Frontend
cd frontend
cp .env.example .env
npm install
npm run typecheck
npm run lint
npm run test
npm run build
npm run dev            # exercise against the running backend

# Or, once Docker is available:
docker compose up --build
```

Then do the manual smoke test Phase 2 described: register -> log in -> create a lead
-> move it through pipeline stages -> add a contact/activity -> check the dashboard ->
log out -> confirm `/` redirects to `/login`. While doing this, diff the real
Lead/Contact/Activity/User JSON responses (or `/swagger-ui.html`) against
`frontend/src/api/types.ts` and fix that file (only) if anything differs.

## Final packaging done this phase

- `Full_Stack_projects/62_ClientFlow.zip` created (source, tests, migrations, docs,
  config examples; `node_modules`, build output, and real `.env` files excluded).
- `Software_Engineering_Portfolio_Tracker.xlsx` updated with Project 62 (ClientFlow),
  status **In Progress** - not marked Completed, because the integration and test
  suite were not actually executed this phase.

## Known limitations / what's left

1. Backend compilation/tests have never been run by a real Java toolchain, across all
   three phases.
2. Frontend `npm install`/typecheck/lint/test/build have never been run either - only
   the static checks listed above.
3. The Lead/Contact/Activity/User/Auth response DTO shapes in `types.ts` are still
   inferred, not confirmed against source.
4. No one has run the backend and frontend together against a live Postgres instance.
5. The new Docker setup is unbuilt and unverified.
