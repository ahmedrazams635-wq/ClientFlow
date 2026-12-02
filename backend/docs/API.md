# ClientFlow API Reference

Base path: `/api/v1`. All endpoints except `/auth/register` and `/auth/login` require
an `Authorization: Bearer <token>` header. Interactive, always-current documentation is
served at runtime at `/swagger-ui.html` (OpenAPI JSON at `/v3/api-docs`).

Every CRM record (leads, contacts, activities) is scoped to the authenticated user:
no endpoint below ever returns or modifies another user's data, and attempting to
access another user's record by id returns `404 Not Found` (not `403`, so as not to
reveal that the record exists).

## Authentication - `/api/v1/auth`

| Method | Path        | Auth | Description |
|--------|-------------|------|-------------|
| POST   | `/register` | none | Create an account. Body: `{ fullName, email, password }`. Returns a JWT + the new user. |
| POST   | `/login`    | none | Body: `{ email, password }`. Returns a JWT + the user. |
| GET    | `/me`       | yes  | Returns the authenticated user's id/name/email/role. |

## Users - `/api/v1/users`

| Method | Path   | Description |
|--------|--------|-------------|
| GET    | `/me`  | Current user's full profile. |
| PUT    | `/me`  | Update profile. Body: `{ fullName }`. |

## Leads - `/api/v1/leads`

| Method | Path          | Description |
|--------|---------------|-------------|
| POST   | ``            | Create a lead. Body: `LeadRequest` (see below). |
| GET    | ``             | Search/list leads. Query params: `status`, `priority`, `search` (matches name/email/company), plus standard Spring pagination (`page`, `size`, `sort`). |
| GET    | `/{id}`       | Get one lead. |
| PUT    | `/{id}`       | Replace a lead's editable fields (including `status`, subject to the transition rule below). |
| PATCH  | `/{id}/status`| Change only the pipeline stage. Body: `{ "status": "QUALIFIED" }`. |
| DELETE | `/{id}`       | Delete a lead. |

`LeadRequest` body:
```json
{
  "name": "Acme Corp",
  "email": "contact@acme.com",
  "phone": "555-0100",
  "company": "Acme Corp",
  "source": "referral",
  "status": "NEW",
  "priority": "HIGH",
  "estimatedValue": 5000.00,
  "notes": "Met at a conference"
}
```
`status` is one of `NEW, CONTACTED, QUALIFIED, PROPOSAL, WON, LOST` (pipeline order).
`priority` is one of `LOW, MEDIUM, HIGH`.

**Stage transition rule:** once a lead's status is `WON` or `LOST` it is considered
closed; further attempts to change its status return `400 Bad Request`. Setting the
same status again is always a no-op. Every other transition is allowed freely (reps
may jump stages in either direction).

## Contacts - `/api/v1/contacts`

| Method | Path    | Description |
|--------|---------|-------------|
| POST   | ``      | Create a contact. Body: `ContactRequest` (below). |
| GET    | ``      | Search/list. Query params: `leadId`, `search` (matches name/email/company), pagination. |
| GET    | `/{id}` | Get one contact. |
| PUT    | `/{id}` | Update a contact. |
| DELETE | `/{id}` | Delete a contact. |

`ContactRequest` body:
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@acme.com",
  "phone": "555-0100",
  "jobTitle": "CTO",
  "company": "Acme Corp",
  "leadId": 12,
  "notes": "Met at a conference"
}
```
`leadId` is optional; if present it must reference one of the caller's own leads
(otherwise `400 Bad Request`).

## Activities - `/api/v1/activities`

| Method | Path    | Description |
|--------|---------|-------------|
| POST   | ``      | Create an activity. Body: `ActivityRequest` (below). |
| GET    | ``      | Search/list. Query params: `leadId`, `contactId`, `type`, pagination. |
| GET    | `/{id}` | Get one activity. |
| PUT    | `/{id}` | Update an activity. |
| DELETE | `/{id}` | Delete an activity. |

`ActivityRequest` body:
```json
{
  "type": "CALL",
  "subject": "Intro call",
  "description": "Discussed requirements",
  "activityDate": "2026-01-10T10:00:00Z",
  "followUpDate": "2026-01-17T10:00:00Z",
  "completed": false,
  "leadId": 12,
  "contactId": 7
}
```
`type` is one of `NOTE, CALL, MEETING, EMAIL, FOLLOW_UP`. `leadId`/`contactId` are
both optional but, like contacts, must belong to the caller when present.

## Dashboard - `/api/v1/dashboard`

| Method | Path        | Description |
|--------|-------------|-------------|
| GET    | `/summary`  | Aggregate metrics for the authenticated user (see below). |

`DashboardSummaryResponse`:
```json
{
  "totalLeads": 24,
  "totalCustomers": 11,
  "newLeadsLast30Days": 6,
  "conversionRatePercent": 16.67,
  "pipelineDistribution": [
    { "status": "NEW", "count": 8 },
    { "status": "CONTACTED", "count": 5 },
    { "status": "QUALIFIED", "count": 3 },
    { "status": "PROPOSAL", "count": 2 },
    { "status": "WON", "count": 4 },
    { "status": "LOST", "count": 2 }
  ],
  "recentActivities": [ "...10 most recent activities, newest first..." ]
}
```
- `totalCustomers` = number of contact records owned by the user.
- `conversionRatePercent` = `WON leads / totalLeads * 100`, rounded to 2 decimals (`0` when there are no leads).
- `pipelineDistribution` always includes all six stages, even with a count of `0`.

## Error format

Every non-2xx response uses the same envelope:
```json
{
  "timestamp": "2026-01-10T10:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/v1/leads",
  "fieldErrors": [ { "field": "name", "message": "Name is required" } ]
}
```
`fieldErrors` is only present for `400` responses caused by Bean Validation failures.

## Pagination

List endpoints return:
```json
{
  "content": [ ... ],
  "page": 0,
  "size": 20,
  "totalElements": 42,
  "totalPages": 3,
  "first": true,
  "last": false
}
```
