---
name: campusconnect-end-of-day-review
description: Verify the day's CampusConnect work across Members A, B, and C against the execution pack, Jira, GitHub, acceptance criteria, and tests; make clear, bounded local fixes when appropriate.
---

# CampusConnect end-of-day review

Review the specified execution-pack day across all three team members. Verify work from evidence, not Jira status, commit counts, or claims alone. Fix clear, directly related defects in the local workspace when safe; report everything else without overstating completion.

## 1. Resolve the review scope

- Identify the day (1-7) from the request or unambiguous active context. If missing or conflicting, ask the user before reviewing. Do not infer it from today's date.
- Read `docs/execution-pack/Day-XX/DAY-OVERVIEW.md` and every `Member-A`, `Member-B`, and `Member-C` `TASKS.md` and `CODING-AGENT-PROMPT.md` for that day. Read `docs/execution-pack/SHARED-CONTRACT.md`, `README.md`, and the relevant API/design documentation.
- Treat the shared contract as authoritative. Keep event creation, calendars, and registration out of scope.
- Each member is responsible only for their assigned work. Use actual Jira issue keys when confirmed; `E1`-`E6` are epic references, not issue keys. If Jira access is available, read the matching issues and assignees. If a task-to-issue match is ambiguous, report it or ask; never guess.

## 2. Gather and validate evidence

- Inspect the current branch, `git status`, relevant diffs, recent commits, and remotes. Do not reset, clean, stash, switch branches, force-push, or overwrite anyone's work. Separate unrelated or uncommitted changes from evidence for the day's tasks; if ownership or scope is unclear, stop before editing.
- Review relevant GitHub branches and pull requests, including their diffs, review state, CI checks, and links to Jira issues. If a tool or login is unavailable, state the gap. Do not infer a person's contribution from AI co-author metadata.
- For each acceptance criterion, inspect the implementation and tests. Run the smallest relevant tests, then the repository's available lint, typecheck, test, and build commands when feasible. In this repository, the usual checks are `npm run lint`, `npm run typecheck`, `npm test -- --ci`, and `npm run build`; verify available scripts first.
- Never claim a check passed unless it actually completed successfully. Distinguish a failing check from a check that could not be run.
- A task with an open, unmerged PR is not Done under the shared contract, even if its code and checks look correct. Jira status is evidence of tracking state, not proof that acceptance criteria passed.

## 3. Fix only what is safe

- Make a local code or test fix only when the defect is clear, directly tied to that day's acceptance criteria, and does not change a shared contract or another member's unclear work.
- Add or update a focused test for a behavior the fix changes, and rerun relevant checks. Do not weaken/delete tests or broaden the feature scope.
- Stop and report instead of choosing between reasonable design alternatives, changing shared API/model semantics, or editing work with unclear ownership.
- Do not commit, push, merge, open/modify PRs, change Jira issues, or alter GitHub settings unless the user explicitly asks for that external action.

## 4. Report

Give an evidence-linked summary with:

- The day and sources checked, including unavailable tools/data.
- One result for each member and each assigned task: **Verified**, **Needs fix**, **In progress / not Done**, **Blocked**, or **Not verifiable**.
- The acceptance criteria checked, relevant file/PR/Jira references, and exact test commands/results.
- Any local fixes made and their validation results.
- Remaining blockers, ambiguities, and the next handoff.

Do not judge individual performance. Do not fabricate issue keys, assignments, PRs, reviews, commits, test results, or completion.
