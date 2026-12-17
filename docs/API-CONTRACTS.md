# CampusConnect API contracts

These shapes define the MVP contract for the Student Clubs & Organizations Hub. All responses use JSON. Do not return private user data from public club routes.

## Shared response shapes

```ts
type ApiError = {
  error: {
    code: string;
    message: string;
  };
};

type Club = {
  id: string;
  name: string;
  description: string;
  category: string;
  department?: string;
  campus?: string;
  contactDetails?: string;
  membershipInfo?: string;
  status: "draft" | "published" | "archived";
  createdAt: string;
  updatedAt: string;
};

type MembershipStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "withdrawn"
  | "left";

type Membership = {
  id: string;
  clubId: string;
  clubName: string;
  status: MembershipStatus;
  requestedAt: string;
  respondedAt: string | null;
};
```

Timestamps are ISO 8601 strings. Public club responses omit `ownerId`; management routes must enforce the current officer's ownership on the server.

## Clubs

### `GET /api/clubs`

Publicly lists published clubs. Optional query parameters:

- `q`: case-insensitive search over club name and description.
- `category`: exact category filter.
- `department`: exact department filter.
- `campus`: exact campus filter.

Success `200`:

```json
{
  "clubs": [
    {
      "id": "club-id",
      "name": "Robotics Club",
      "description": "Build and learn together.",
      "category": "Technology",
      "department": "Engineering",
      "campus": "Main",
      "membershipInfo": "Open to all students.",
      "status": "published",
      "createdAt": "2026-01-01T10:00:00.000Z",
      "updatedAt": "2026-01-01T10:00:00.000Z"
    }
  ]
}
```

### `GET /api/clubs/[id]`

Returns one published club using the `Club` shape. Return `404` for missing, draft, or archived clubs.

### `POST /api/clubs`

Club officer only. Creates a draft club owned by the authenticated officer.

Request:

```json
{
  "name": "Robotics Club",
  "description": "Build and learn together.",
  "category": "Technology",
  "department": "Engineering",
  "campus": "Main",
  "contactDetails": "club@example.edu",
  "membershipInfo": "Open to all students."
}
```

Success `201`: `{ "club": Club }`.

### `PATCH /api/clubs/[id]`

Owning club officer only. Accepts one or more editable profile fields from the create request. `ownerId`, `status`, and timestamps are not client-editable. Success `200`: `{ "club": Club }`.

### `PATCH /api/clubs/[id]/status`

Owning club officer only. Request: `{ "status": "published" | "archived" }`. A draft may be published; a published club may be archived. Success `200`: `{ "club": Club }`. Archived clubs are not publicly listed and cannot receive membership requests.

## Memberships

### `POST /api/clubs/[id]/membership`

Authenticated student only. Request body is empty. The club must be published. Success `201`: `{ "membership": Membership }`. A second request while a membership is pending or approved returns `409`. A student may submit again after the previous membership is rejected, withdrawn, or left; the existing record is reused and its request timestamp is refreshed.

### `PATCH /api/clubs/[id]/membership/[membershipId]`

Owning club officer only. Request: `{ "status": "approved" | "rejected" }`. Only a pending request can be reviewed. Success `200`: `{ "membership": Membership }`.

### `DELETE /api/clubs/[id]/membership`

Authenticated student only; the request applies to that student's membership in the club. Pending requests become `withdrawn`; approved memberships become `left`. Other states return `409`. Success `200`: `{ "membership": Membership }`.

### `GET /api/my-clubs`

Authenticated student only. Returns only the current student's memberships.

Success `200`:

```json
{
  "memberships": [
    {
      "id": "membership-id",
      "clubId": "club-id",
      "clubName": "Robotics Club",
      "status": "pending",
      "requestedAt": "2026-01-01T10:00:00.000Z",
      "respondedAt": null
    }
  ]
}
```

### `GET /api/clubs/[id]/members`

Owning club officer only. Returns approved members only, with minimal profile data.

Success `200`: `{ "members": [{ "id": "user-id", "name": "Student Name", "joinedAt": "2026-01-01T10:00:00.000Z" }] }`.

## Errors and authorization

Errors use the `ApiError` shape. Use `400` for malformed input, `401` when authentication is required, `403` for an authenticated user without the required role or ownership, `404` for missing or inaccessible resources, `409` for duplicate requests or invalid state transitions, and `500` only for unexpected server errors. Never serialize password hashes (including in account/session responses), session secrets, or another student's private membership data.
