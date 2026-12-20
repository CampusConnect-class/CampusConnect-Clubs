# CampusConnect: Student Clubs & Organizations Hub

GitHub repository: [CampusConnect-class/CampusConnect-Clubs](https://github.com/CampusConnect-class/CampusConnect-Clubs)

CampusConnect helps students discover campus clubs and organizations and request
membership through one searchable directory. Club officers can maintain
organization profiles, review membership requests, and view their member
rosters. The MVP focuses on discovery and membership, not event creation or
scheduling.

The application includes public club discovery, student authentication and
membership requests, and club-officer tools for profile management,
publishing/archiving, membership review, and member rosters.

## Stack

- Next.js App Router and TypeScript
- Tailwind CSS
- MongoDB Atlas with Mongoose
- Auth.js Credentials for authentication
- Jest and React Testing Library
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
before using database or authentication features. If `.env.local` already
exists, add the required variable names without replacing its existing values.
Never commit `.env.local`, database URLs, auth secrets, or credentials.

## Application pages

- `/`: public club directory and search.
- `/clubs/[id]`: public details for a published club.
- `/register`, `/login`, and `/my-clubs`: student account and membership flows.
- `/dashboard`: a club officer's owned clubs, status and pending request counts.
- `/clubs/new` and `/clubs/[id]/edit`: club profile management.
- `/clubs/[id]/members`: review pending requests and view the approved roster.

Officer pages and APIs enforce the signed-in officer's ownership on the server.
The member roster exposes only approved members' names and join dates.

## Database setup

Create a development MongoDB database and set `MONGODB_URI` in `.env.local`.
The committed `.env.example` uses a local MongoDB URI and contains no
credentials. Verify that the configured URI connects without writing data:

```bash
npm run db:check
```

The check loads `.env.local`, performs a MongoDB ping, and reports only success
or a sanitized error name; it never prints the connection string.

Provision club-officer accounts only through the controlled development script:

```bash
npm run db:provision:club-officer
npm run db:seed:clubs
```

Set `SEED_CLUB_OFFICER_NAME`, `SEED_CLUB_OFFICER_EMAIL`, and
`SEED_CLUB_OFFICER_PASSWORD` in `.env.local` before provisioning. The password
is hashed and is never printed or committed. Never place real passwords or
database credentials in source control. `.env.local` must not be committed;
only variable names and placeholders belong in `.env.example`.

## Authentication setup

Auth.js Credentials uses the shared Mongoose connection and User model. Set
`AUTH_SECRET` in `.env.local`, generating a development value with:

```bash
npx auth secret
```

The secret is required for signed/encrypted session tokens and must not be
committed. User passwords are stored as bcrypt hashes; the User model excludes
hashes from normal queries and JSON/object serialization.
Self-service password recovery is not available yet. Contact the account
administrator to arrange a reset through an approved process; never share
passwords in chat or source control.
`AUTH_TRUST_HOST=true` is included for local development. Set it in a
self-hosted deployment only when the application is behind a trusted reverse
proxy; Auth.js detects Vercel automatically.

## Validation

```bash
npm run lint
npm run typecheck
npm test -- --ci
npm run build
```

GitHub Actions runs these checks on pushes and pull requests to `main`.

## Contribution workflow

- `main` is the integration branch. Do not commit directly to it after the
  initial bootstrap.
- Branch from the latest `main` using
  `feature/<jira-key>-short-description`, `fix/`, `test/`, or `docs/`.
- Open pull requests against `main`; include the Jira key, summary, test
  results, and screenshots for UI changes.
- Wait for CI and a teammate's review before merge. Do not merge your own PR.
- Never force-push shared branches or commit secrets.

## Team roles

- Member A (Organization Discovery & Frontend): `Bethlehemyi`
- Member B (Organization Management & Backend): repository owner
  `yeabsraesubalew1-sketch`
- Member C (Authentication & Memberships): `netsanet2751`

See [docs/execution-pack/SHARED-CONTRACT.md](docs/execution-pack/SHARED-CONTRACT.md)
for product scope, roles, data model, and team workflow, and
[docs/API-CONTRACTS.md](docs/API-CONTRACTS.md) for the agreed request and
response shapes. The original ZIP and root-level extraction are ignored; use
the tracked pack under `docs/execution-pack/`.

## Agent skills

The team can use the [CampusConnect agent skills](docs/skills/README.md) for
day kickoff, daily implementation handoffs, and end-of-day verification in
GitHub Copilot.
