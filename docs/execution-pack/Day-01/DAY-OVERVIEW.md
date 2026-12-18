# Day 1 — Foundation and team workflow

**Goal:** Create a shared, runnable repository and establish contracts, database/auth foundations, Jira and CI.

## Shared actions
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; keep unfinished work in In Progress and flag blockers in comments/labels rather than claiming it is Done.
- Use the agreed shared contract and API docs. Do not change request/response shapes or shared model semantics unilaterally.
- Review rotation: A reviews B; B reviews C; C reviews A. Reviewer checks correctness, authorization, error handling, tests and scope.
- Every PR targets main, passes CI and receives review before merge. Do not merge your own PR.
- The initial Next.js scaffold and public repository have already been created and pushed to `main` by Member B. Member A and C should fetch the latest `main` before creating their branches; do not recreate the project or repository.
- Create six Jira epics and a Kanban board with Backlog, To Do, In Progress, In Review and Done.
- Create `.github/workflows/ci.yml` for pushes to working branches and PRs to main: install, lint, typecheck, tests when configured, production build. Do not silently skip a missing test script.
- Create docs/API-CONTRACTS.md with exact JSON field names and error convention after the team agrees them.

## Member folders
- Member-A: Organization Discovery & Frontend
- Member-B: Organization Management & Backend
- Member-C: Authentication & Memberships

## Current team assignment
- Member A: `Bethlehemyi`
- Member B: repository owner `yeabsraesubalew1-sketch`
- Member C: `netsanet2751`
