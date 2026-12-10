# SHARED-CONTRACT.md — CampusConnect

## Product scope
CampusConnect is a campus events platform. Students browse published events, search/filter, view details, register/cancel and view their registrations. Organizers create/edit/publish/cancel events, set capacity and view attendees for their own events.

**Out of scope for this one-week MVP:** chat, real-time notifications, email invitations, payments, multi-institution tenancy, elaborate admin panel, custom identity provider, calendar sync and mobile app.

## Stack
Next.js App Router + TypeScript; Tailwind CSS; MongoDB Atlas + Mongoose; an established authentication solution; Jest; Playwright; GitHub; Jira; GitHub Actions; Vercel. Verify versions/library compatibility at setup. Do not introduce major dependencies or change frameworks without group agreement.

## Roles
- `student`: default self-service signup; browse and manage own registrations.
- `organizer`: provisioned for MVP through a controlled seed/admin process; manages only owned events.
- Anonymous visitors: browse published events, cannot register/manage.
- Enforce authorization server-side, not just by hiding UI.

## Data model contract
- User: name, normalized unique email, passwordHash, role (`student` | `organizer`), timestamps.
- Event: title, description, category, location, startDate, endDate, positive integer capacity, status (`draft` | `published` | `cancelled`), organizerId, timestamps.
- Registration: userId, eventId, status, registeredAt, timestamps; unique compound index on userId + eventId.
- Prefer reactivating an existing cancelled registration for the same user/event pair rather than creating duplicates. Document the exact semantics.

## API contract
- GET `/api/events`: public published events; agreed search/category query params.
- GET `/api/events/[id]`: public published event detail; not-found for missing/inaccessible.
- POST `/api/events`: organizer only.
- PATCH `/api/events/[id]`: owning organizer only.
- Prefer PATCH status=`cancelled` over hard DELETE.
- POST `/api/events/[id]/register`: authenticated student; published event; available capacity.
- DELETE `/api/events/[id]/register`: authenticated user cancels own registration.
- GET `/api/my-registrations`: authenticated user's registrations only.
- GET `/api/events/[id]/attendees`: owning organizer only.
- Exact JSON field names and error envelope must be written in `docs/API-CONTRACTS.md` on Day 1. Do not guess another member's response shape or change contracts unilaterally.

## Jira
Create six epics: E1 Foundation & DevOps; E2 Authentication & Accounts; E3 Event Discovery; E4 Event Management; E5 Event Registration; E6 Testing, Deployment & Documentation.
Use Kanban columns Backlog, To Do, In Progress, In Review, Done. Jira generates real issue keys; `E1`-`E6` in these files are epic references, not issue keys.
Every task: assignee, epic, labels, due day, acceptance criteria. Add branch/PR link and test evidence. Mark Done only after acceptance criteria pass, PR is reviewed and merged.

## GitHub
- `main` is integration branch; no direct commits.
- Branch format: `feature/<jira-key>-short-description`, `fix/<jira-key>-short-description`, `test/<jira-key>-short-description`, `docs/<jira-key>-short-description`.
- Use package manager from lockfile; do not mix npm/pnpm/yarn.
- Never commit `.env.local`, database URLs, auth secrets or credentials. Commit `.env.example` with names/placeholders only.
- PR includes Jira key, summary, tests actually run/results, screenshots for UI, known limitations.
- Review rotation: A reviews B; B reviews C; C reviews A.
- Merge only after CI succeeds and reviewer approves. Do not force-push shared branches or rewrite another member's commits.

## GitHub Actions and deployment
CI on pushes to working branches and PRs to main: install, lint, typecheck, tests, production build. Add Playwright E2E workflow for PRs when ready. Vercel Git integration handles preview deployments and production deployment from main; do not duplicate Vercel deployment in Actions.

## Definition of Done
Functionality works; relevant validation and tests exist; changes pushed; PR reviewed and merged; Jira updated; no known critical regression.

## Mandatory coding-agent rules
1. Inspect working tree, branch, remotes, lockfile, scripts and relevant files before editing.
2. If working tree is dirty or contains unclear work, stop; never stash/reset/clean/overwrite another person's changes.
3. Fetch latest remote state; verify remote/main; branch from latest main. Never commit directly to main.
4. Read this contract and current API docs. Stop if conflict; do not silently alter shared contracts.
5. Implement only assigned scope. Reuse existing utilities. Do not add unapproved features.
6. Add/update relevant tests and docs. Never weaken/delete tests just to pass.
7. Run focused tests, lint, typecheck, full tests where feasible and production build. Report exact commands/results; never claim unrun checks passed.
8. Inspect diff/status and stage only intended files.
9. Commit meaningful messages with Jira key when supplied; push without force.
10. Open PR with `gh` only if installed, authenticated and correct repo confirmed. Otherwise provide exact PR title/body for manual creation.
11. Do not merge own PR. Wait for designated reviewer.
12. Do not claim Jira update unless actually performed with available integration.
13. Never invent issue keys, PR numbers, hashes, test results, deployment URLs or successful actions.
14. Final report: files changed, commands/results, branch, commit, push/PR status, reviewer, Jira actions and blockers.
