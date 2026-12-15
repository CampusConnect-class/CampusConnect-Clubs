# Day 3 — Complete core user journeys
## Your role: Organization Management & Backend

**Day goal:** Complete discovery, club officer management and membership request journeys using real integrated data.

## Your tasks
### 1. Implement club profile editing API and UI
- **Epic:** E4 (replace with actual Jira epic key)
- **Assignee:** Member-B
- **Implementation:** Implement PATCH endpoint and club officer edit form; enforce ownership server-side.
- **Acceptance criteria:** Owner can edit; another user cannot edit the club.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Implement publishing and archival
- **Epic:** E4 (replace with actual Jira epic key)
- **Assignee:** Member-B
- **Implementation:** Implement draft/published/archived transitions and consistent public visibility rules.
- **Acceptance criteria:** Only the authorized owner can change status; archived clubs cannot receive membership requests.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Complete club officer dashboard
- **Epic:** E4 (replace with actual Jira epic key)
- **Assignee:** Member-B
- **Implementation:** Show the club officer's own clubs, status and membership request counts with create/edit links.
- **Acceptance criteria:** Club officers see only their own clubs and can navigate management actions.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 4. Implement member listing
- **Epic:** E4 (replace with actual Jira epic key)
- **Assignee:** Member-B
- **Implementation:** Implement protected member endpoint and basic member UI for club owner.
- **Acceptance criteria:** Only club owner can view members.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 5. Add organization management tests
- **Epic:** E4 (replace with actual Jira epic key)
- **Assignee:** Member-B
- **Implementation:** Test create/edit/status/ownership/validation behavior.
- **Acceptance criteria:** Positive and negative authorization cases are covered.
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