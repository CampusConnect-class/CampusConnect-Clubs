# Day 2 — First functional features
## Your role: Organization Management & Backend

**Day goal:** Each member delivers a demonstrable first feature slice with a reviewed PR.

## Your tasks
### 1. Implement public club read APIs
- **Epic:** E4 (replace with actual Jira epic key)
- **Assignee:** Member-B
- **Implementation:** Implement GET `/api/clubs` for published clubs with agreed search/category params and GET `/api/clubs/[id]`.
- **Acceptance criteria:** Correct response shapes; unpublished/archived clubs are not exposed publicly.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Implement club profile creation API and validation
- **Epic:** E4 (replace with actual Jira epic key)
- **Assignee:** Member-B
- **Implementation:** Implement POST `/api/clubs` with server-side club officer authorization and validation.
- **Acceptance criteria:** Anonymous/student requests rejected; valid club officer creates club; invalid data returns useful errors.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Build club officer club profile creation form
- **Epic:** E4 (replace with actual Jira epic key)
- **Assignee:** Member-B
- **Implementation:** Create club officer-only club form with validation, loading, success and error states.
- **Acceptance criteria:** A club officer can create a club; unauthorized users cannot create it through the UI or API.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 4. Add club seed data
- **Epic:** E4 (replace with actual Jira epic key)
- **Assignee:** Member-B
- **Implementation:** Create deterministic development seed for sample clubs; make repeat runs safe.
- **Acceptance criteria:** Seed is repeatable and sample published clubs appear in discovery.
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
- Push branch and open PR targeting main; request review from Member C. If `gh` is unavailable/unauthenticated, provide PR title/body for manual creation.
- Do not merge your own PR. Update Jira with PR URL and test evidence; only mark Done after merge.

## End-of-day handoff
- Add a Jira comment summarizing completed work, tests actually run, PR URL, and blockers.
- Tell the team what is merged, what remains open, and what the next day depends on.
- Work in an unmerged PR is not Done.