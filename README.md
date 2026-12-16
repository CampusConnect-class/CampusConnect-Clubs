# CampusConnect: Student Clubs & Organizations Hub

GitHub repository: [yeabsraesubalew1-sketch/CampusConnect-Clubs](https://github.com/yeabsraesubalew1-sketch/CampusConnect-Clubs)

CampusConnect helps students discover campus clubs and organizations and request
membership through one searchable directory. Club officers can maintain
organization profiles, review membership requests, and view their member
rosters. The MVP focuses on discovery and membership, not event creation or
scheduling.

This repository provides the Next.js application foundation; product features
will be added from the shared execution pack.

## Stack

- Next.js App Router and TypeScript
- Tailwind CSS
- MongoDB Atlas with Mongoose (database setup is a follow-up)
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

Open [http://localhost:3000](http://localhost:3000). The initial landing page
does not require environment variables. When database or authentication
configuration is added, copy `.env.example` to `.env.local` and fill in local
values. Never commit `.env.local`, database URLs, auth secrets, or credentials.

## Database setup

To work with the MongoDB backend, create a development database and
configure the environment variable before starting the app.

```bash
# Copy the example file and fill in your development-only value.
cp .env.example .env.local

# Set the MongoDB connection string in .env.local.
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/campusconnect
```

`.env.local` must never be committed. Only `.env.example` and variable names
belong in version control.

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
day kickoff, daily implementation handoffs, and end-of-day verification. Skill
files are available to GitHub Copilot, Cline, and Claude Code.
