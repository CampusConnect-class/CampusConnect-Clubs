# Day 7 — Final verification, evidence and demonstration
## Your role: Organization Discovery & Frontend

**Day goal:** Verify production, complete evidence, and prepare a concise demonstration without adding scope.

## Your tasks
### 1. Run final public discovery smoke test
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Verify homepage, listing, search/filter, details, responsive layout and console.
- **Acceptance criteria:** Discovery checks pass on production; evidence recorded.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Prepare discovery demo segment
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Prepare walkthrough of student-facing discovery and explain owned components/API integration.
- **Acceptance criteria:** Member can independently demonstrate and explain their work.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Audit README and submission links
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Verify repository, deployment URL, screenshots and project overview.
- **Acceptance criteria:** All links work and project information is complete.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

## Shared actions and dependencies
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; use Blocked/In Progress rather than claiming unfinished work is Done.
- Use the agreed shared contract and API docs. Do not change request/response shapes or shared model semantics unilaterally.
- Review rotation: A reviews B; B reviews C; C reviews A. Reviewer checks correctness, authorization, error handling, tests and scope.
- Every PR targets main, passes CI and receives review before merge. Do not merge your own PR.
- No feature additions. Verify the deployed URL, Jira board, GitHub branches/commits/PRs/reviews, Actions history, tests and README.
- Each member must demonstrate their own feature and explain implementation, tests, a problem encountered and how it was resolved.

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