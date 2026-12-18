# Coding-agent prompt — Day 3: Complete core user journeys

You are working as **Member-C**, responsible for **Authentication & Memberships** on CampusConnect.

## Read first
Read `SHARED-CONTRACT.md`, the current README, and existing `docs/API-CONTRACTS.md`/design notes. The shared contract is authoritative unless the team explicitly changes it.

## Today's assigned scope
- Implement club membership request endpoint (Epic E5): Implement POST `/api/clubs/[id]/membership`; require a signed-in student, a published club, and duplicate checks. Acceptance: A valid request succeeds; duplicate, archived, and unpublished club requests are rejected.
- Implement membership request withdrawal (Epic E5): Implement the DELETE endpoint with ownership checks. Acceptance: A student can withdraw their own pending request or leave their approved membership, but cannot change another student's membership.
- Build My Clubs page (Epic E5): Show signed-in user's membership requests and club profile details with empty/loading/error states. Acceptance: Only current user's membership requests appear.
- Add membership request feedback and edge handling (Epic E5): Add success/error feedback and prevent repeated submissions; refresh UI after actions. Acceptance: User receives clear feedback and updated membership request state.
- Add membership request tests (Epic E5): Cover duplicates, club visibility status, withdrawal ownership, state transitions and access control. Acceptance: Critical membership request rules are tested.

## Required inputs
Ask the human for actual Jira issue key(s) before naming branches/commits/PRs if they are not supplied. E1–E6 are epic references, not issue keys. Confirm repository/remote if ambiguous. Ask for missing environment setup rather than guessing credentials.

## Mandatory repository workflow
1. Inspect `pwd`, `git status --short --branch`, current branch, `git remote -v`, recent commits, lockfile, package scripts and relevant files.
2. If the working tree is dirty or contains unclear changes, STOP and report. Do not stash, reset, clean, overwrite or checkout over another person's work.
3. Fetch latest remote state; verify which remote is the shared repository and identify its main branch. Do not assume remote name without checking.
4. Confirm the current branch is not main. Create a new branch from latest main using the actual Jira key: `feature/<KEY>-short-description`, `fix/<KEY>-...`, `test/<KEY>-...` or `docs/<KEY>-...`.
5. Implement only the assigned scope. Reuse existing utilities and components. Do not add out-of-scope features, duplicate database/auth helpers, or change shared API/model contracts without team approval.
6. Add/update tests and documentation. Never delete or weaken tests just to make checks pass.
7. Run focused tests, lint, TypeScript check, full test suite where feasible, and production build using the package manager from the lockfile. Report exact commands and outcomes. If a script is absent or blocked, say so; do not claim it passed.
8. Inspect `git diff --check`, `git diff` and `git status`. Stage only files relevant to today's tasks.
9. Commit progressively with meaningful messages (`feat:`, `fix:`, `test:`, `docs:`); include the actual Jira key when provided.
10. Push to the verified remote without force. If rejected, fetch and reconcile safely; never overwrite remote work.
11. Open a PR targeting main only if `gh` is installed, authenticated and confirmed to point at the correct repository. PR must include Jira key, summary, tests actually run/results, screenshots for UI changes and known limitations. Request review from **Member B**.
12. Do not approve or merge your own PR. If `gh` is unavailable or unauthenticated, provide exact PR title/body and state that it was not opened.
13. Do not claim Jira was updated unless you have Jira access and actually performed the update. Otherwise provide the exact issue status/comment/PR link for the human to enter.
14. Never invent Jira keys, commit hashes, PR numbers/URLs, test results, push success, or deployment URLs.

## Team coordination for today
- All members: confirm the Member A/B/C assignments and ensure access to GitHub and Jira.
- All members: update Jira issues as work starts; add branch and PR links; attach actual test evidence; keep unfinished work in In Progress and flag blockers in comments/labels rather than claiming it is Done.
- Use the agreed shared contract and API docs. Do not change request/response shapes or shared model semantics unilaterally.
- Review rotation: A reviews B; B reviews C; C reviews A. Reviewer checks correctness, authorization, error handling, tests and scope.
- Every PR targets main, passes CI and receives review before merge. Do not merge your own PR.
- If a dependent API is not merged, use only a typed mock adapter matching the agreed contract; do not wait idle or invent a competing schema.
- Keep PRs focused; update from main safely and never force-push shared branches.

## Final report required
Report:
- Actual Jira issue keys addressed
- Branch and verified remote
- Files changed and implementation summary
- Exact commands run and pass/fail results
- Commit hash(es)
- Whether push succeeded
- PR URL and requested reviewer, or exact manual PR title/body
- Jira updates performed or required manually
- Blockers and next handoff

If a safety precondition fails, stop and report instead of improvising.
