# CampusConnect: Student Clubs & Organizations Hub

GitHub repository: [CampusConnect-class/CampusConnect-Clubs](https://github.com/CampusConnect-class/CampusConnect-Clubs)  
Live deployment: [campus-connect-clubs-two.vercel.app](https://campus-connect-clubs-two.vercel.app/)

CampusConnect helps students discover campus clubs and organizations and manage
membership requests through a searchable web directory. Club officers can
create and edit organization profiles, publish or archive clubs, review pending
membership requests, and inspect approved member rosters. The MVP covers club
discovery, authentication, profile management, and membership workflows. Event
creation and scheduling are out of scope.

## Stack

- Next.js 16 (App Router, Turbopack, `cacheComponents: true`) and React 19
- TypeScript 5 and Tailwind CSS 4
- MongoDB with Mongoose 9
- Auth.js v5 (`next-auth`) Credentials provider with JWT sessions and `bcryptjs`
- Jest 30 and React Testing Library
- Playwright for end-to-end smoke checks
- GitHub Actions for CI
- Vercel for deployment

Use npm and the committed `package-lock.json`; do not mix package managers.

## Local setup

Requirements: Node.js 22 and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3100](http://localhost:3100). Configure `.env.local`
before using database or authentication features. Copy variable names from
`.env.example` without committing `.env.local`, database URLs, auth secrets, or
credentials.

## Application pages

- `/`: landing page with a six-club preview of published clubs and role-aware actions.
- `/clubs`: full searchable, filterable, and paginated directory of published clubs.
- `/clubs/[id]`: public details for a published club, with role-aware membership request/withdraw/leave controls for students and management links for the owning officer.
- `/register` and `/login`: student account registration and credential sign-in.
- `/my-clubs`: signed-in student view of pending requests and past/active memberships.
- `/dashboard`: club officer dashboard showing owned clubs, statuses, and pending request counts.
- `/clubs/new` and `/clubs/[id]/edit`: draft creation and profile editing for club officers.
- `/clubs/[id]/members`: pending request review (approve/reject) and approved member roster.

The app also includes a custom CampusConnect icon (`src/app/icon.svg` and
`src/app/favicon.ico`), route-level loading skeletons (`loading.tsx` for `/`,
`/clubs`, `/clubs/[id]`, `/dashboard`, and `/my-clubs`), error boundaries
(`src/app/error.tsx` and `src/app/global-error.tsx`), and a styled 404 page
(`src/app/not-found.tsx`).

Officer pages and management API routes verify both the `club_officer` role and
club ownership on the server. The roster endpoint returns only approved
members' names and join dates.

## API routes

- `GET /api/clubs`: public paginated list of published clubs (`q`, `category`, `department`, `campus`, `page`, `pageSize`).
- `GET /api/clubs/options`: distinct filter values for published clubs plus canonical categories; legacy `North` campus values are grouped under `Main`.
- `GET /api/clubs/[id]`: public profile for a published club.
- `POST /api/clubs`: create a draft club (`club_officer`).
- `PATCH /api/clubs/[id]`: update editable fields on an owned club (`club_officer`).
- `PATCH /api/clubs/[id]/status`: transition `draft -> published` or `published -> archived` on an owned club (`club_officer`).
- `POST /api/clubs/[id]/membership`: submit or resubmit a student membership request with optional `reason` (max 500 chars).
- `DELETE /api/clubs/[id]/membership`: withdraw a pending request or leave an approved membership (`student`).
- `PATCH /api/clubs/[id]/membership/[membershipId]`: approve or reject a pending request (`club_officer`, owner only).
- `GET /api/clubs/[id]/members`: approved member roster for an owned club (`club_officer`, owner only).
- `GET /api/my-clubs`: current student's membership records (`student`).
- `POST /api/auth/register`: register a new `student` account.
- `GET/POST /api/auth/[...nextauth]`: Auth.js session and credentials handlers.

## Database setup

Set `MONGODB_URI` in `.env.local` (the committed `.env.example` points to a
local MongoDB URI and contains no credentials). Verify connectivity without
writing data:

```bash
npm run db:check
```

Provision a development club-officer account and load deterministic sample clubs:

```bash
npm run db:provision:club-officer
npm run db:seed:clubs
```

Set `SEED_CLUB_OFFICER_NAME`, `SEED_CLUB_OFFICER_EMAIL`, and
`SEED_CLUB_OFFICER_PASSWORD` in `.env.local` before provisioning. Passwords are
hashed with bcrypt (12 salt rounds) and are never printed or committed.

To preview or migrate legacy `campus: "North"` club documents to `"Main"`:

```bash
npm run db:migrate-north-campus
npm run db:migrate-north-campus -- --apply
```

## Authentication setup

Auth.js Credentials uses the shared Mongoose connection helper and the `User`
model. Generate a local `AUTH_SECRET` with:

```bash
npx auth secret
```

Store it in `.env.local`. Passwords are stored as bcrypt hashes, and
`passwordHash` is excluded from default queries (`select: false`) and from
`toJSON`/`toObject` serialization. Self-service password recovery is not
implemented yet; contact an administrator if a reset is needed.

`AUTH_TRUST_HOST=true` is included in `.env.example` for local development. On
self-hosted deployments set it only behind a trusted reverse proxy; Auth.js
detects Vercel automatically.

## Validation

```bash
npm run lint
npm run typecheck
npm test -- --ci
npm run test:e2e
npm run build
```

GitHub Actions (`.github/workflows/ci.yml`) runs lint, typecheck, Jest unit
tests, Playwright Chromium E2E tests, and the production build on pushes to
non-`main` branches and on pull requests targeting `main`.

## Current limitations

- Self-service password recovery is not implemented.
- Production deployment verification against MongoDB Atlas depends on the deployment environment's `MONGODB_URI` and network access configuration.

## Documentation

Full project documentation is available in
[CampusConnect_Documentation.pdf](CampusConnect_Documentation.pdf). See
[docs/API-CONTRACTS.md](docs/API-CONTRACTS.md) for API request and response
shapes.

## Contribution workflow

- `main` is the integration branch. Do not commit directly to it after the
  initial bootstrap.
- Branch from the latest `main` using `feature/<jira-key>-short-description`,
  `fix/`, `test/`, or `docs/`.
- Open pull requests against `main` with the Jira key, summary, test results,
  and screenshots for UI changes.
- Wait for CI and a teammate's review before merging. Do not merge your own PR.
- Never force-push shared branches or commit secrets.

## Team

Debre Berhan University, College of Computing

- Yeabsra Esubalew (Member B, Organization Management & Backend, `DBU1702001`): `yeabsraesubalew1-sketch`
- Bethlehem Yirdaw (Member A, Organization Discovery & Frontend, `DBU1700509`): `Bethlehemyi`
- Netsanet Enawagaw (Member C, Authentication & Memberships, `DBU1800816`): `netsanet2751`
