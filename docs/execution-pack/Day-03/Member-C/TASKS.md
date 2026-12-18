# Day 3 — Complete core user journeys
## Your role: Authentication & Memberships

**Day goal:** Complete discovery, club officer management and membership request journeys using real integrated data.

## Your tasks
### 1. Implement club membership request endpoint
- **Epic:** E5 (`CAMPUS-8`)
- **Assignee:** Member-C
- **Implementation:** Implement POST `/api/clubs/[id]/membership`; require a signed-in student, a published club, and duplicate checks.
- **Acceptance criteria:** Valid membership request succeeds; duplicate, archived, and unpublished club attempts are rejected.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Implement membership request withdrawal
- **Epic:** E5 (`CAMPUS-8`)
- **Assignee:** Member-C
- **Implementation:** Implement the DELETE endpoint with ownership checks so pending requests become `withdrawn` and approved memberships become `left`.
- **Acceptance criteria:** A student can withdraw their own pending request or leave their approved membership, but cannot change another student's membership.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Build My Clubs page
- **Epic:** E5 (`CAMPUS-8`)
- **Assignee:** Member-C
- **Implementation:** Show signed-in user's membership requests and club profile details with empty/loading/error states.
- **Acceptance criteria:** Only current user's membership requests appear.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 4. Add membership request feedback and edge handling
- **Epic:** E5 (`CAMPUS-8`)
- **Assignee:** Member-C
- **Implementation:** Add success/error feedback and prevent repeated submissions; refresh UI after actions.
- **Acceptance criteria:** User receives clear feedback and updated membership request state.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 5. Add membership request tests
- **Epic:** E5 (`CAMPUS-8`)
- **Assignee:** Member-C
- **Implementation:** Cover duplicates, club visibility status, withdrawal ownership and access control.
- **Acceptance criteria:** Critical membership request rules are tested.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

## Shared actions and dependencies
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; keep unfinished work in In Progress and flag blockers in comments/labels rather than claiming it is Done.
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
- Push branch and open PR targeting main; request review from Member B. If `gh` is unavailable/unauthenticated, provide PR title/body for manual creation.
- Do not merge your own PR. Update Jira with PR URL and test evidence; only mark Done after merge.

## End-of-day handoff
- Add a Jira comment summarizing completed work, tests actually run, PR URL, and blockers.
- Tell the team what is merged, what remains open, and what the next day depends on.
- Work in an unmerged PR is not Done.