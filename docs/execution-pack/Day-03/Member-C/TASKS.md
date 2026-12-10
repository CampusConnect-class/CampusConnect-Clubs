# Day 3 — Complete core user journeys
## Your role: Authentication & Registration

**Day goal:** Complete discovery, organizer management and registration journeys using real integrated data.

## Your tasks
### 1. Implement event registration endpoint
- **Epic:** E5 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Implement POST `/api/events/[id]/register`; require signed-in student, published event, capacity and duplicate checks.
- **Acceptance criteria:** Valid registration succeeds; duplicate/full/cancelled/unpublished attempts are rejected.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Implement registration cancellation
- **Epic:** E5 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Implement DELETE endpoint with ownership checks and consistent cancelled status semantics.
- **Acceptance criteria:** User can cancel own registration, not another user's.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Build My Events page
- **Epic:** E5 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Show signed-in user's registrations and event details with empty/loading/error states.
- **Acceptance criteria:** Only current user's registrations appear.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 4. Add registration feedback and edge handling
- **Epic:** E5 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Add success/error feedback and prevent repeated submissions; refresh UI after actions.
- **Acceptance criteria:** User receives clear feedback and updated registration state.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 5. Add registration tests
- **Epic:** E5 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Cover duplicates, capacity, event status, cancellation ownership and access control.
- **Acceptance criteria:** Critical registration rules are tested.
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