---
name: campusconnect-day-task
description: Prepare and execute a CampusConnect execution-pack day for a team member. Use the assigned member/day tasks, ask if either is unclear, follow repository and team workflow, and report verified results.
---

# CampusConnect day task

Use this skill when starting or handing an agent a daily CampusConnect task. Establish the exact member and day, load the matching instructions, then implement only that member's assigned scope.

## 1. Confirm member and day

- Resolve the member (A, B, or C) and day (1-7) from the user's message and active context. Accept an explicit path such as `Day-03/Member-B` as evidence.
- If either value is missing, ambiguous, or contradictory, ask the user before proceeding. Do not guess from the current date, account name, branch, or prior contributors.
- If the user only wants a ready-to-paste prompt and not implementation, produce the prompt after resolving scope; otherwise continue with the task.

## 2. Read the source of truth

Read `docs/execution-pack/Day-XX/DAY-OVERVIEW.md`, the selected member's `TASKS.md` and `CODING-AGENT-PROMPT.md`, `docs/execution-pack/SHARED-CONTRACT.md`, `README.md`, and relevant API/design docs. Follow any more specific repository or task instructions.

- Work only on the selected member's tasks and acceptance criteria. Keep event creation, calendars, and registration out of scope.
- The shared contract is authoritative. Do not unilaterally change API shapes, model semantics, dependencies, or another member's task.
- `E1`-`E6` are epic references, not Jira issue keys. If a real issue key is required for a branch, commit, or PR and is not supplied or verifiable, ask for it. Never invent one.
- Respect team review rotation and the rule that contributors do not merge their own PRs.

## 3. Protect shared work and implement

- Before editing, inspect the current branch, `git status --short --branch`, remotes, latest relevant `main`, package scripts, and target files.
- Do not reset, clean, stash, overwrite, or checkout over uncommitted work. If the task prompt says to stop on a dirty worktree, stop and report. If unrelated changes exist, preserve them and ask if ownership or safe scope is unclear.
- Follow the task prompt's branch, implementation, test, documentation, and review requirements. Make focused changes, add/update relevant tests, and inspect the final diff and status.
- Run the relevant checks available in this repository: `npm run lint`, `npm run typecheck`, `npm test -- --ci`, and `npm run build`. Verify package scripts first and report exact outcomes; never claim an unrun or failed check passed.
- Do not claim Jira was updated, code was pushed, or a PR was opened unless the action actually succeeded and the destination was verified. Do not merge your own PR or force-push.

## 4. Commit attribution

- Never add a `Co-authored-by: Copilot` trailer to commits for this project. Do not add a different AI co-author trailer either.
- If the IDE automatically inserts a Copilot trailer, remove it from the commit message you are creating before committing. Do not rewrite existing commits and do not change global Git configuration. If the IDE will not let you disable the trailer for this commit, stop before committing and tell the user how it is configured.
- Make no claims about human authorship, testing, or review that are not true. The student remains responsible for understanding and reviewing AI-assisted changes.

## 5. Finish with a truthful handoff

Report the member/day, confirmed Jira issue keys, branch and remote, files changed, acceptance criteria addressed, exact checks and results, commit/push/PR state, Jira updates actually made or still needed, and blockers/next steps. Mark work Done only when the shared contract's conditions are met, including review and merge. If the user requested only a prompt, output a ready-to-paste prompt with these same constraints instead.
