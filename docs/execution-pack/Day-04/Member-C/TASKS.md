# Day 4 — Integration and system verification
## Your role: Authentication & Memberships

**Day goal:** Integrate all features, test end-to-end journeys, and fix cross-feature defects.

## Your tasks
### 1. Verify authentication and membership request journeys
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Test sign-up/login/logout, protected routes, membership requests, duplicate prevention, withdrawal, state transitions and My Clubs.
- **Acceptance criteria:** All scenarios pass or bugs are filed.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Fix session and authorization defects
- **Epic:** E2 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Resolve assigned auth/session/role issues and verify server-side enforcement.
- **Acceptance criteria:** No known critical auth defect remains.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Verify membership request consistency
- **Epic:** E5 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Test repeated requests, membership state transitions, withdrawal and member counts; fix race/consistency issues within MVP scope.
- **Acceptance criteria:** Membership invariants hold; limitations are documented.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

## Shared actions and dependencies
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; use Blocked/In Progress rather than claiming unfinished work is Done.
- Use the agreed shared contract and API docs. Do not change request/response shapes or shared model semantics unilaterally.
- Review rotation: A reviews B; B reviews C; C reviews A. Reviewer checks correctness, authorization, error handling, tests and scope.
- Every PR targets main, passes CI and receives review before merge. Do not merge your own PR.
- Feature freeze: only implement agreed MVP work, integration fixes and tests. Log defects as Jira Bugs with reproduction steps, expected/actual result, priority and owner.
- Test the integrated journeys: browse/search/detail; sign up/login; request/withdraw membership/My Clubs; club officer create/edit/publish/archive/membership requests/member roster; unauthorized requests rejected.

## GitHub actions expected
- Inspect working tree, current branch, remotes, lockfile/package manager, scripts and latest remote main before editing.
- Create a branch from latest main using `feature/<actual-jira-key>-short-description` (or `fix/`, `test/`, `docs/` as appropriate).
- Commit progressively with meaningful messages; include real Jira key when known.
- Run relevant tests, lint, typecheck and production build where available; inspect `git diff --check`, `git diff` and `git status`; stage only intended files.
- Push branch and open PR targeting main; request review from Member A. If `gh` is unavailable/unauthenticated, provide PR title/body for manual creation.
- Do not merge your own PR. Update Jira with PR URL and test evidence; only mark Done after merge.

## End-of-day handoff
- Add a Jira comment summarizing completed work, tests actually run, PR URL, and blockers.
- Tell the team what is merged, what remains open, and what the next day depends on.
- Work in an unmerged PR is not Done.