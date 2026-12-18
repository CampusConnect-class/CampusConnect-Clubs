# Day 4 — Integration and system verification

**Goal:** Integrate all features, test end-to-end journeys, and fix cross-feature defects.

## Shared actions
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; keep unfinished work in In Progress and flag blockers in comments/labels rather than claiming it is Done.
- Use the agreed shared contract and API docs. Do not change request/response shapes or shared model semantics unilaterally.
- Review rotation: A reviews B; B reviews C; C reviews A. Reviewer checks correctness, authorization, error handling, tests and scope.
- Every PR targets main, passes CI and receives review before merge. Do not merge your own PR.
- Feature freeze: only implement agreed MVP work, integration fixes and tests. Log defects as Jira Bugs with reproduction steps, expected/actual result, priority and owner.
- Test the integrated journeys: browse/search/detail; sign up/login; request/withdraw membership/My Clubs; club officer create/edit/publish/archive/membership requests/member roster; unauthorized requests rejected.

## Member folders
- Member-A: Organization Discovery & Frontend
- Member-B: Organization Management & Backend
- Member-C: Authentication & Memberships
