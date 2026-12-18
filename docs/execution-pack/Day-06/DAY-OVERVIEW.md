# Day 6 — Production deployment and documentation

**Goal:** Deploy the release candidate to Vercel, configure production services safely, and finish docs.

## Shared actions
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; keep unfinished work in In Progress and flag blockers in comments/labels rather than claiming it is Done.
- Use the agreed shared contract and API docs. Do not change request/response shapes or shared model semantics unilaterally.
- Review rotation: A reviews B; B reviews C; C reviews A. Reviewer checks correctness, authorization, error handling, tests and scope.
- Every PR targets main, passes CI and receives review before merge. Do not merge your own PR.
- Deploy through Vercel Git integration: preview for PRs, production from main. Do not create duplicate deployment action in GitHub Actions.
- Configure production environment variables only in Vercel settings; never commit secrets. Use a dedicated production MongoDB database/user with least privilege.
- All production fixes go through a branch, PR, review and merge; no direct hotfix to main.

## Member folders
- Member-A: Organization Discovery & Frontend
- Member-B: Organization Management & Backend
- Member-C: Authentication & Memberships
