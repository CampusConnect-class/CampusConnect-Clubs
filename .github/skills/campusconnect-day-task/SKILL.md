---
name: campusconnect-day-task
description: Prepare and execute a CampusConnect execution-pack day for a team member. Check prior work and blockers, use Jira transitions when available, follow repository workflow, and report verified results and exact next actions.
---

# CampusConnect day task

Use this skill when starting or handing an agent a daily CampusConnect task. Establish the exact member and day, check what is already done and what is blocking progress, then implement only that member's assigned scope.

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
- Inspect the current implementation, member branches/PRs, reviews, CI results, Jira issue status/comments, and dependencies before editing. Use Jira MCP read/search tools when available and GitHub tools or `gh` for repository evidence. Match Jira issues by confirmed key or unambiguous exact task title, and verify summary and assignee before writing.
- Tell the member what was already implemented, what remains, and any evidenced dependency or environment limitation before changing files. Do not duplicate completed work or blame another member without evidence. If a missing integration is blocked by another member's unfinished work, use the day prompt's safe fallback (such as a typed mock matching the shared contract) when applicable, and report the dependency.
- If an issue key cannot be matched confidently, do not transition it or invent one. Ask for the key or continue only with work that does not require it.

## 3. Protect shared work and implement

- Before editing, inspect the current branch, `git status --short --branch`, remotes, latest relevant `main`, package scripts, and target files.
- Do not reset, clean, stash, overwrite, or checkout over uncommitted work. If the task prompt says to stop on a dirty worktree, stop and report. If unrelated changes exist, preserve them and ask if ownership or safe scope is unclear.
- Follow the task prompt's branch, implementation, test, documentation, and review requirements. Make focused changes, add/update relevant tests, and inspect the final diff and status.
- Run the relevant checks available in this repository: `npm run lint`, `npm run typecheck`, `npm test -- --ci`, and `npm run build`. Verify package scripts first and report exact outcomes; never claim an unrun or failed check passed.
- Before creating a branch, requesting/submitting a review, or merging, tell the member which issue/branch/PR is involved, what you intend to do, and why. Then proceed only when the task prompt authorizes it and the safeguards below pass.
- Create a branch only with a clean worktree, verified shared remote, fetched latest `main`, and confirmed Jira key. If the branch already exists or worktree ownership is unclear, stop and ask instead of switching or overwriting.
- Review only when the selected member is the designated reviewer under the review rotation. Review actual code and test evidence; request changes for real defects and approve only when acceptance criteria pass. Never approve the selected member's own PR.
- Attempt a merge only when the selected member is authorized, is not the PR author, the designated review is approved, required CI checks pass, and the PR targets `main`. Otherwise leave it unmerged and state exactly who must do what.
- Use Jira MCP/GitHub integrations only when actually available and authenticated. Verify each transition/action by rereading its result. Do not claim Jira was updated, code was pushed, a review was submitted, or a PR was merged unless verified. Never merge your own PR or force-push.

## 4. Commit attribution and Jira workflow

- Never add a `Co-authored-by: Copilot` trailer to commits for this project.
- If the IDE automatically inserts a Copilot trailer, remove it from the commit message you are creating before committing. Do not rewrite existing commits and do not change global Git configuration. If the IDE will not let you disable the trailer for this commit, stop before committing and tell the user how it is configured.
- When implementation of a confirmed issue begins, use the Jira MCP transition capability to move it to **In Progress**, after checking its current status. Do not regress an issue already in review, done, or cancelled. If Jira MCP is unavailable or the transition fails, continue safely and give the member the confirmed issue key and exact target status/manual Jira action.
- When coding is ready but the PR is not reviewed and merged, transition the issue to **In Review** if the workflow allows. Do not mark it **Done** just because implementation finished. Mark **Done** only after acceptance criteria pass, review is approved, and changes are merged, as required by the shared contract.
- Make no claims about human authorship, testing, or review that are not true. The student remains responsible for understanding and reviewing AI-assisted changes.

## 5. Finish with a truthful handoff

Report the member/day, confirmed Jira issue keys, branch and remote, files changed, acceptance criteria addressed, exact checks and results, commit/push/PR state, verified Jira transitions, and blockers/next steps.

End with a **Member action checklist**. For every remaining action, name its owner (selected member, designated reviewer, authorized merger, or issue assignee), exact action, issue/PR link or identifier, order/dependency, and concrete steps. Include only work not already completed. For example: the member pushes the branch and opens a PR with Jira key and test results; the member requests review from the designated teammate; that reviewer checks the diff and CI and approves or requests changes; an authorized non-author merges after approval and passing checks; then the assignee moves Jira to Done. If a tool is unavailable or lacks permission, provide exact manual UI steps or commands. If the user requested only a prompt, output a ready-to-paste prompt with these same constraints instead.
