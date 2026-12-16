# Day 6 — Production deployment and documentation
## Your role: Organization Discovery & Frontend

**Day goal:** Deploy the release candidate to Vercel, configure production services safely, and finish docs.

## Your tasks
### 1. Connect repository to Vercel
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Configure Vercel Git integration, correct root/build settings and main production branch.
- **Acceptance criteria:** Main builds and produces a public deployment URL.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Verify production public pages
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Test homepage, discovery, filters, details, responsive layout and public navigation.
- **Acceptance criteria:** HTTPS public pages work without broken assets or production errors.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Write README overview and feature guide
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-A
- **Implementation:** Document purpose, users, shipped features, screenshots if available, deployment URL and team members.
- **Acceptance criteria:** README accurately describes the delivered application.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

## Shared actions and dependencies
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; use Blocked/In Progress rather than claiming unfinished work is Done.
- Use the agreed shared contract and API docs. Do not change request/response shapes or shared model semantics unilaterally.
- Review rotation: A reviews B; B reviews C; C reviews A. Reviewer checks correctness, authorization, error handling, tests and scope.
- Every PR targets main, passes CI and receives review before merge. Do not merge your own PR.
- Deploy through Vercel Git integration: preview for PRs, production from main. Do not create duplicate deployment action in GitHub Actions.
- Configure production environment variables only in Vercel settings; never commit secrets. Use a dedicated production MongoDB database/user with least privilege.
- All production fixes go through a branch, PR, review and merge; no direct hotfix to main.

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