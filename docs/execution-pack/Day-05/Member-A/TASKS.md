# Day 5 — Testing, quality gate and release candidate
## Your role: Organization Discovery & Frontend

**Day goal:** Freeze features, strengthen automated test evidence, and produce a stable release candidate.

## Your tasks
### 1. Finalize discovery unit/component tests
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Cover club cards, search/filter behavior, empty and error states.
- **Acceptance criteria:** Tests pass consistently and run in CI.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Finalize Playwright discovery journey
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Automate opening site, browsing, filtering/searching and opening club profile details with deterministic data.
- **Acceptance criteria:** E2E journey passes locally and in CI where configured.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Perform UI/accessibility/responsive pass
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Check keyboard use, labels, mobile layout, readability and browser console errors.
- **Acceptance criteria:** No release-blocking UI defects; accepted limitations documented.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

## Shared actions and dependencies
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; use Blocked/In Progress rather than claiming unfinished work is Done.
- Use the agreed shared contract and API docs. Do not change request/response shapes or shared model semantics unilaterally.
- Review rotation: A reviews B; B reviews C; C reviews A. Reviewer checks correctness, authorization, error handling, tests and scope.
- Every PR targets main, passes CI and receives review before merge. Do not merge your own PR.
- No new features. Focus on tests, bugs, accessibility/usability and release blockers.
- Run lint, typecheck, test suite and production build from a clean checkout. Run Playwright with deterministic test data; diagnose flaky tests.
- Identify a release-candidate commit at end of day; list any accepted limitations.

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