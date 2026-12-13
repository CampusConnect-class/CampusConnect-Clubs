# Day 1 — Foundation and team workflow
## Your role: Authentication & Registration

**Day goal:** Create a shared, runnable repository and establish contracts, database/auth foundations, Jira and CI.

## Your tasks
### 1. Define User model and roles
- **Epic:** E2 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** The initial scaffold is already on `main`, created by Member-B. Branch from the latest `main`; coordinate with B to reuse the shared connection helper. Define normalized unique email, name, passwordHash and student/organizer role.
- **Acceptance criteria:** Email is unique/normalized; role defaults to student; passwordHash is never exposed.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Select and configure established authentication approach
- **Epic:** E2 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Choose a compatible established solution with the team; configure minimum skeleton and document required environment variable names.
- **Acceptance criteria:** Auth dependencies/config install; no custom identity protocol or unnecessary auth infrastructure.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Implement password hash/verify utilities
- **Epic:** E2 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Use an established password hashing library; add focused tests if the test runner exists.
- **Acceptance criteria:** No plaintext password storage/logging; valid and invalid password checks are covered.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 4. Agree Registration data contract
- **Epic:** E5 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Coordinate with B; define userId, eventId, status and registeredAt plus unique user/event pair. Implement only if shared DB conventions are ready.
- **Acceptance criteria:** Registration schema contract is documented; no competing connection or conflicting model.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

## Shared actions and dependencies
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; use Blocked/In Progress rather than claiming unfinished work is Done.
- Use the agreed shared contract and API docs. Do not change request/response shapes or shared model semantics unilaterally.
- Review rotation: A reviews B; B reviews C; C reviews A. Reviewer checks correctness, authorization, error handling, tests and scope.
- Every PR targets main, passes CI and receives review before merge. Do not merge your own PR.
- The initial scaffold and repository are already on `main`, created by Member-B. All follow-up work branches from the latest `main`.
- Create six Jira epics and a Kanban board with Backlog, To Do, In Progress, In Review and Done.
- Create `.github/workflows/ci.yml` for pushes to working branches and PRs to main: install, lint, typecheck, tests when configured, production build. Do not silently skip a missing test script.
- Create docs/API-CONTRACTS.md with exact JSON field names and error convention after the team agrees them.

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