# Day 5 — Testing, quality gate and release candidate

**Goal:** Freeze features, strengthen automated test evidence, and produce a stable release candidate.

## Shared actions
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; keep unfinished work in In Progress and flag blockers in comments/labels rather than claiming it is Done.
- Use the agreed shared contract and API docs. Do not change request/response shapes or shared model semantics unilaterally.
- Review rotation: A reviews B; B reviews C; C reviews A. Reviewer checks correctness, authorization, error handling, tests and scope.
- Every PR targets main, passes CI and receives review before merge. Do not merge your own PR.
- No new features. Focus on tests, bugs, accessibility/usability and release blockers.
- Run lint, typecheck, test suite and production build from a clean checkout. Run Playwright with deterministic test data; diagnose flaky tests.
- Identify a release-candidate commit at end of day; list any accepted limitations.

## Member folders
- Member-A: Organization Discovery & Frontend
- Member-B: Organization Management & Backend
- Member-C: Authentication & Memberships
