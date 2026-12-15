# Day 6 — Production deployment and documentation
## Your role: Authentication & Memberships

**Day goal:** Deploy the release candidate to Vercel, configure production services safely, and finish docs.

## Your tasks
### 1. Configure production authentication environment
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Set auth secret/base URL/provider variables in Vercel; verify cookie/session behavior on production domain.
- **Acceptance criteria:** Sign-up/login/logout work on deployed domain; secrets stay in settings.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 2. Verify production authorization
- **Epic:** E2 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Test student/club officer accounts, protected pages and direct API authorization.
- **Acceptance criteria:** Unauthorized direct requests are rejected.
- **Jira actions:** Create/locate the issue; set assignee, epic, labels and due day; move to In Progress when starting; add dependencies/blockers; add branch and PR links; move to In Review when PR opens; move to Done only after review, merge and acceptance criteria pass.

### 3. Document environment and testing
- **Epic:** E6 (replace with actual Jira epic key)
- **Assignee:** Member-C
- **Implementation:** Document variable names (not values), test commands, CI workflows and troubleshooting.
- **Acceptance criteria:** Setup/testing documentation is complete and contains no secrets.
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
- Push branch and open PR targeting main; request review from Member A. If `gh` is unavailable/unauthenticated, provide PR title/body for manual creation.
- Do not merge your own PR. Update Jira with PR URL and test evidence; only mark Done after merge.

## End-of-day handoff
- Add a Jira comment summarizing completed work, tests actually run, PR URL, and blockers.
- Tell the team what is merged, what remains open, and what the next day depends on.
- Work in an unmerged PR is not Done.