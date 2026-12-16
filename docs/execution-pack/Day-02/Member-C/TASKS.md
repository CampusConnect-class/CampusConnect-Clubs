# Day 2 — First functional features
## Your role: Authentication & Memberships

**Day goal:** Each member delivers a demonstrable first feature slice with a reviewed PR.

## Your tasks
### 1. Complete account registration, login and logout
- **Epic:** E2 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Implement agreed auth flow and server-side validation; normalize email.
- **Acceptance criteria:** Student can sign up, log in, retain valid session across refresh, and log out.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Build login and sign-up pages
- **Epic:** E2 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Create accessible forms with validation and loading/error feedback.
- **Acceptance criteria:** Forms work on mobile/desktop and show useful validation.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Implement reusable server-side auth/role guards
- **Epic:** E2 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Create helpers for requiring a user and checking role; coordinate use with B's routes.
- **Acceptance criteria:** Anonymous and wrong-role requests are rejected server-side.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 4. Add authentication tests
- **Epic:** E2 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Test password verification, membership request validation and core auth behavior.
- **Acceptance criteria:** Tests cover success and failure cases; no secrets in output.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

## Shared actions and dependencies
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; use Blocked/In Progress rather than claiming unfinished work is Done.
- Use the agreed shared contract and API docs. Do not change request/response shapes or shared model semantics unilaterally.
- Review rotation: A reviews B; B reviews C; C reviews A. Reviewer checks correctness, authorization, error handling, tests and scope.
- Every PR targets main, passes CI and receives review before merge. Do not merge your own PR.
- If a dependent API is not merged, use only a typed mock adapter matching the agreed contract; do not wait idle or invent a competing schema.
- Keep PRs focused; update from main safely and never force-push shared branches.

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