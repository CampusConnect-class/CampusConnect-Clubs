# SHARED-CONTRACT.md — CampusConnect: Student Clubs & Organizations Hub

## Product scope
CampusConnect helps students discover campus clubs and organizations and request membership through one searchable directory. Students can browse and filter published club profiles, view membership information, request to join, withdraw a pending request, leave a club, and see their memberships. Club officers can create and maintain their assigned club profiles, review requests, and view their member roster.

The problem addressed is fragmented or hard-to-find information about active campus organizations and unclear ways to join them. The MVP focuses on discovery and membership, not on running a club's events.

**Explicitly out of scope:** event creation, event calendars, event registration, scheduling, chat, real-time notifications, payments, multi-institution tenancy, elaborate admin panels, custom identity providers, and mobile apps. Do not add event-management features, even if they appear in the original execution pack.

## Stack
Next.js App Router + TypeScript; Tailwind CSS; MongoDB Atlas + Mongoose; an established authentication solution; Jest; Playwright; GitHub; Jira; GitHub Actions; Vercel. Verify versions/library compatibility at setup. Do not introduce major dependencies or change frameworks without group agreement.

## Roles
- `student`: default self-service signup; browse published clubs and manage their own membership requests and memberships.
- `club_officer`: provisioned for the MVP through a controlled seed/admin process; manages only assigned club profiles, membership requests, and member lists.
- Anonymous visitors: browse published clubs; cannot request membership or manage clubs.
- Enforce authorization server-side, not just by hiding UI.

## Data model contract
- User: name, normalized unique email, passwordHash, role (`student` | `club_officer`), timestamps.
- Club: name, description, category, department/campus, contact details, optional membership information, status (`draft` | `published` | `archived`), ownerId, timestamps. Membership information is guidance for students, not a custom eligibility or capacity engine.
- Membership: userId, clubId, status (`pending` | `approved` | `rejected` | `withdrawn` | `left`), requestedAt, respondedAt, timestamps; unique compound index `{ userId: 1, clubId: 1 }`.
- A student can have at most one membership record for a club. Allowed transitions are pending to approved, rejected, or withdrawn; approved to left; and rejected, withdrawn, or left back to pending when the student submits a new request. Reuse the existing record and refresh request timestamps when resubmitting.

## API contract
- GET `/api/clubs`: public published clubs; agreed search/category/department query params.
- GET `/api/clubs/[id]`: public published club profile; not-found for missing or inaccessible clubs.
- POST `/api/clubs`: club officer only; create a draft club profile owned by the current officer.
- PATCH `/api/clubs/[id]`: owning club officer only.
- PATCH `/api/clubs/[id]/status`: owning club officer only; publish or archive a profile.
- POST `/api/clubs/[id]/membership`: authenticated student requests membership in a published club.
- PATCH `/api/clubs/[id]/membership/[membershipId]`: owning club officer approves or rejects a pending request.
- DELETE `/api/clubs/[id]/membership`: authenticated student withdraws their pending request or leaves their own approved membership.
- GET `/api/my-clubs`: authenticated user's membership requests and memberships only.
- GET `/api/clubs/[id]/members`: owning club officer only.
- Exact JSON field names and error envelope are defined in `docs/API-CONTRACTS.md`. Do not guess another member's response shape or change contracts unilaterally.

## Jira
Create six epics: E1 Foundation & DevOps; E2 Authentication & Accounts; E3 Organization Discovery; E4 Organization Management; E5 Membership Management; E6 Testing, Deployment & Documentation.
Use Kanban columns Backlog, To Do, In Progress, In Review, Done. Jira generates real issue keys; `E1`–`E6` in these files are epic references, not issue keys.
Every task: assignee, epic, labels, due day, acceptance criteria. Add branch/PR link and test evidence. Mark Done only after acceptance criteria pass, PR is reviewed, and changes are merged.

## GitHub
- `main` is the integration branch; no direct commits.
- Branch format: `feature/<jira-key>-short-description`, `fix/<jira-key>-short-description`, `test/<jira-key>-short-description`, or `docs/<jira-key>-short-description`.
- Use the package manager from the lockfile; do not mix npm/pnpm/yarn.
- Never commit `.env.local`, database URLs, auth secrets, or credentials. Commit `.env.example` with names/placeholders only.
- PR includes Jira key, summary, tests actually run/results, screenshots for UI, and known limitations.
- Review rotation: A reviews B; B reviews C; C reviews A.
- Merge only after CI succeeds and the reviewer approves. Do not force-push shared branches or rewrite another member's commits.

## GitHub Actions and deployment
CI on pushes to working branches and PRs to main: install, lint, typecheck, tests, production build. Add Playwright E2E workflow for PRs when ready. Vercel Git integration handles preview deployments and production deployment from main; do not duplicate Vercel deployment in Actions.

## Definition of Done
Functionality works; relevant validation and tests exist; changes are pushed; PR is reviewed and merged; Jira is updated; no known critical regression.

## Mandatory coding-agent rules
1. Inspect working tree, branch, remotes, lockfile, scripts, and relevant files before editing.
2. If the working tree is dirty or contains unclear work, stop; never stash/reset/clean/overwrite another person's changes.
3. Fetch latest remote state; verify remote/main; branch from latest main. Never commit directly to main.
4. Read this contract and current API docs. Stop if there is a conflict; do not silently alter shared contracts.
5. Implement only assigned scope. Reuse existing utilities. Do not add unapproved features.
6. Add/update relevant tests and docs. Never weaken/delete tests just to pass.
7. Run focused tests, lint, typecheck, full suites where feasible, and production build. Report exact commands/results; never claim unrun checks passed.
8. Inspect diff/status and stage only intended files.
9. Commit meaningful messages with the Jira key when supplied; push without force.
10. Open a PR with `gh` only if installed, authenticated, and confirmed to target the correct repo. Otherwise provide the exact PR title/body for manual creation.
11. Do not merge your own PR. Wait for the designated reviewer.
12. Do not claim a Jira update unless it was actually performed with available integration.
13. Never invent issue keys, PR numbers, hashes, test results, deployment URLs, or successful actions.
14. Final report: files changed, commands/results, branch, commit, push/PR status, reviewer, Jira actions, and blockers.
