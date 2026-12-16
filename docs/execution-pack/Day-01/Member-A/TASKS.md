# Day 1 — Foundation and team workflow
## Your role: Organization Discovery & Frontend

**Day goal:** Create a shared, runnable repository and establish contracts, database/auth foundations, Jira and CI.

## Your tasks
### 1. Bootstrap Next.js repository
- **Epic:** E1 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** The Next.js App Router + TypeScript scaffold, Tailwind setup, shared layout, and starter page are already on `main`, created by Member-B. Do not recreate the scaffold or commit directly to `main`.
- **Acceptance criteria:** Verify the existing baseline is available on `main`; any Jira completion/status update must follow the team's review and Definition of Done rules.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Create GitHub repository and invite members
- **Epic:** E1 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** The public repository exists with `main` as its default branch. Member-A and Member-C already have write access.
- **Acceptance criteria:** Repository URL is shared and all three assigned GitHub accounts have write access.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Create Jira project, Kanban board and epics
- **Epic:** E1 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Create Backlog/To Do/In Progress/In Review/Done columns and six epics: Foundation & DevOps; Authentication & Accounts; Organization Discovery; Organization Management; Membership Management; Testing, Deployment & Documentation.
- **Acceptance criteria:** All members can access board; epics and columns exist.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 4. Create README and contribution conventions
- **Epic:** E1 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Document purpose, stack, setup, environment policy, branch/PR rules and team roles.
- **Acceptance criteria:** A new contributor can follow setup instructions without verbal help.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

## Shared actions and dependencies
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; use Blocked/In Progress rather than claiming unfinished work is Done.
- Use the agreed shared contract and API docs. Do not change request/response shapes or shared model semantics unilaterally.
- Review rotation: A reviews B; B reviews C; C reviews A. Reviewer checks correctness, authorization, error handling, tests and scope.
- Every PR targets main, passes CI and receives review before merge. Do not merge your own PR.
- The initial scaffold and repository are already on `main`, created by Member-B. Other members fetch the latest `main` before branching; do not recreate the baseline.
- Create six Jira epics and a Kanban board with Backlog, To Do, In Progress, In Review and Done.
- Create `.github/workflows/ci.yml` for pushes to working branches and PRs to main: install, lint, typecheck, tests when configured, production build. Do not silently skip a missing test script.
- Create docs/API-CONTRACTS.md with exact JSON field names and error convention after the team agrees them.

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