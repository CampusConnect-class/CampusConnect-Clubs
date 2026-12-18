# Day 2 — First functional features
## Your role: Organization Discovery & Frontend

**Day goal:** Each member delivers a demonstrable first feature slice with a reviewed PR.

## Your tasks
### 1. Build public homepage and discovery layout
- **Epic:** E3 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Create landing/discovery page, navigation, club list section and responsive layout using typed mock data if API is not merged.
- **Acceptance criteria:** Page renders at mobile/desktop sizes; no dead controls; loading/empty/error states exist.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Create reusable ClubCard and club-list components
- **Epic:** E3 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Build typed reusable cards showing title, date, location, category and availability when supplied.
- **Acceptance criteria:** Components render from typed props and mock fixtures.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Implement search and category-filter UI
- **Epic:** E3 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Implement functional search/filter state behind a replaceable data adapter; do not invent API response formats.
- **Acceptance criteria:** Search and filters visibly affect results; filtering logic is not duplicated.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 4. Configure Playwright baseline
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Add Playwright config and homepage smoke test if feasible; otherwise record a Day 3 follow-up.
- **Acceptance criteria:** Playwright runs locally or exact blocker is recorded.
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
- Push branch and open PR targeting main; request review from Member B. If `gh` is unavailable/unauthenticated, provide PR title/body for manual creation.
- Do not merge your own PR. Update Jira with PR URL and test evidence; only mark Done after merge.

## End-of-day handoff
- Add a Jira comment summarizing completed work, tests actually run, PR URL, and blockers.
- Tell the team what is merged, what remains open, and what the next day depends on.
- Work in an unmerged PR is not Done.

### Task 4: Playwright Baseline

- Installed `@playwright/test` version 1.66.1.
- Created `playwright.config.ts`.
- Created `tests/e2e/homepage.spec.ts`.
- Added the `test:e2e` npm script.
- Verified test discovery using `npx playwright test --list`.
- Result: 1 homepage test successfully detected.
- Blocker: Chromium browser download failed because of network connection errors (ECONNRESET and timeout).
- Follow-up: Retry Chromium installation and execute the homepage smoke test on Day 3.
