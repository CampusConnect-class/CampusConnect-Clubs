# CampusConnect: Student Clubs & Organizations Hub

GitHub repository: [CampusConnect-class/CampusConnect-Clubs](https://github.com/CampusConnect-class/CampusConnect-Clubs)  
Live deployment: [campus-connect-clubs-two.vercel.app](https://campus-connect-clubs-two.vercel.app/)

CampusConnect helps students discover campus clubs and organizations and manage membership requests through a searchable web directory. Club officers can create and edit organization profiles, publish or archive clubs, review pending membership requests, and inspect approved member rosters.

The MVP covers club discovery, authentication, profile management, and membership workflows. Event creation and scheduling are out of scope.

## Stack

- React 19, Vite 8, and React Router 7 (SPA with lazy route code-splitting)
- Express 5 API server (`server/`) bundled with `esbuild` and run with `tsx` in development
- TypeScript 5 and Tailwind CSS 4 (`@tailwindcss/vite`)
- MongoDB with Mongoose 9
- HttpOnly cookie JWT authentication (`jsonwebtoken`, `cookie-parser`, `helmet`, `bcryptjs`)
- Vitest 5 and React Testing Library
- Playwright for end-to-end smoke checks
- GitHub Actions for CI

Use npm and the committed `package-lock.json`. Do not mix package managers.

## Local setup

Requirements: Node.js 22 and npm.

```bash
npm ci
npm run dev
```

`npm run dev` starts both the Vite React app at [http://localhost:3100](http://localhost:3100) and the Express API at `http://localhost:4000`, proxied under `/api`.

You can also run them separately:

```bash
npm run dev:client
npm run dev:server
```

Configure `.env.local` before using database or authentication features. Copy variable names from `.env.example`. Never commit `.env.local`, database URLs, authentication secrets, or credentials.

## Application pages

- `/`: Landing page with a six-club preview of published clubs and role-aware actions.
- `/clubs`: Full searchable, filterable, and paginated directory of published clubs.
- `/clubs/:id`: Public details for a published club, with role-aware membership controls for students and management links for the owning officer.
- `/register` and `/login`: Student account registration and credential sign-in.
- `/my-clubs`: Signed-in student view of pending requests and past or active memberships.
- `/dashboard`: Club officer dashboard showing owned clubs, statuses, and pending request counts.
- `/clubs/new` and `/clubs/:id/edit`: Draft creation and profile editing for club officers.
- `/clubs/:id/members`: Pending request review (approve/reject) and approved member roster.

The app also includes a custom CampusConnect icon (`public/icon.svg`), route-level loading skeletons, a global React error boundary, and a styled 404 page.

Officer pages and management API routes verify both the `club_officer` role and club ownership on the server. The roster endpoint returns only approved members' names and join dates.

## API routes

- `GET /api/health`: API liveness check.
- `GET /api/clubs`: Public paginated list of published clubs (`q`, `category`, `department`, `campus`, `page`, `pageSize`).
- `GET /api/clubs/options`: Distinct filter values for published clubs plus canonical categories.
- `GET /api/clubs/:id`: Public profile for a published club, plus viewer ownership or membership status when signed in.
- `POST /api/clubs`: Create a draft club (`club_officer`).
- `PATCH /api/clubs/:id`: Update editable fields on an owned club (`club_officer`).
- `PATCH /api/clubs/:id/status`: Publish or archive an owned club (`club_officer`).
- `POST /api/clubs/:id/membership`: Submit or resubmit a student membership request.
- `DELETE /api/clubs/:id/membership`: Withdraw a pending request or leave an approved membership (`student`).
- `PATCH /api/clubs/:id/membership/:membershipId`: Approve or reject a pending request (`club_officer`, owner only).
- `GET /api/clubs/:id/members`: Approved member roster for an owned club (`club_officer`, owner only).
- `GET /api/my-clubs`: Current student's membership records (`student`).
- `GET /api/officer/clubs`: Signed-in officer's owned clubs and pending request counts (`club_officer`).
- `GET /api/officer/clubs/:id`: Single owned club for editing (`club_officer`, owner only).
- `GET /api/officer/clubs/:id/requests`: Club name and pending membership requests (`club_officer`, owner only).
- `POST /api/auth/register`: Register a new student account and set the session cookie.
- `POST /api/auth/login`: Verify credentials and set an HttpOnly JWT session cookie.
- `POST /api/auth/logout`: Clear the session cookie.
- `GET /api/auth/me`: Return the current signed-in user or `null`.

## Database setup

Set `MONGODB_URI` in `.env.local`. Verify connectivity without writing data:

```bash
npm run db:check
```

Provision a development club-officer account and load deterministic sample clubs:

```bash
npm run db:provision:club-officer
npm run db:seed:clubs
```

Set `SEED_CLUB_OFFICER_NAME`, `SEED_CLUB_OFFICER_EMAIL`, and `SEED_CLUB_OFFICER_PASSWORD` in `.env.local` before provisioning.

Passwords are hashed with bcrypt and are never printed or committed.

To preview or migrate legacy `campus: "North"` club documents to `"Main"`:

```bash
npm run db:migrate-north-campus
npm run db:migrate-north-campus -- --apply
```

## Authentication setup

Authentication is handled by the Express API using JWT sessions stored in HttpOnly cookies.

- `POST /api/auth/register` creates a student account.
- `POST /api/auth/login` verifies credentials and creates a session.
- `POST /api/auth/logout` clears the session cookie.
- `GET /api/auth/me` returns the currently authenticated user.

Passwords are hashed using bcrypt. Session cookies are configured by the server and are not accessible to client-side JavaScript.

Configure the required environment variables in `.env.local`. Never commit database URLs, authentication secrets, passwords, or credentials.

## Validation

Run the following commands before submitting changes:

```bash
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

The project uses Vitest for unit and component tests and Playwright for end-to-end tests.

GitHub Actions (`.github/workflows/ci.yml`) runs linting, TypeScript type checking, Vitest tests, Playwright Chromium end-to-end tests, and the production build.

CI runs on pushes to branches other than `main` and on pull requests targeting `main`.

## Current limitations

- Self-service password recovery is not implemented.
- Production deployment verification against MongoDB Atlas depends on the deployment environment's `MONGODB_URI` and network access configuration.

## Documentation

Full project documentation is available in `CampusConnect_Documentation.pdf`.

See `docs/API-CONTRACTS.md` for API request and response shapes.

## Contribution workflow

- Follow the repository's agreed branch and pull-request workflow.
- Do not commit directly to the integration branch.
- Include the Jira key, summary, test results, and screenshots for UI changes in pull requests.
- Wait for CI and a teammate's review before merging.
- Do not merge your own pull request.
- Never force-push shared branches or commit secrets.

## Team

Debre Berhan University, College of Computing

- Yeabsra Esubalew (Member B, Organization Management & Backend): `yeabsraesubalew1-sketch`
- Bethlehem Yirdaw (Member A, Organization Discovery & Frontend): `Bethlehemyi`
- Netsanet Enawagaw (Member C, Authentication & Memberships): `netsanet2751`