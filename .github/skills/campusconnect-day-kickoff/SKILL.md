---
name: campusconnect-day-kickoff
description: Prepare a CampusConnect execution-pack day by checking all three members' tasks and moving eligible Jira issues for the selected day to To Do. Use before a team workday begins.
---

# CampusConnect day kickoff

Use before the team starts a specified execution-pack day. Review tasks for Members A, B, and C, confirm their Jira issues, and transition eligible issues to **To Do**. This skill changes Jira status only; it does not change assignments, priorities, due dates, descriptions, or code.

## 1. Resolve the day and task set

- Identify the day (1-7) from the request or unambiguous active context. If missing or conflicting, ask the user; never infer it from today's date.
- Read `docs/execution-pack/Day-XX/DAY-OVERVIEW.md` and the `TASKS.md` and `CODING-AGENT-PROMPT.md` files for all three members. Read `docs/execution-pack/SHARED-CONTRACT.md` to understand the team's Jira workflow.
- Treat the member/day files as the source for planned work. Do not include tasks from another day or unrelated Jira backlog items.
- `E1`-`E6` are epic references, not Jira issue keys. Resolve each task to a real Jira issue in project `CAMPUS` using Jira MCP search/read tools when available. Match by actual issue key or an unambiguous task title and verify the assignee and summary. Never guess or create issues.
- If an issue is missing, ambiguous, assigned to the wrong member, or cannot be read, do not transition it. Report the task and ask for the correct issue key or human decision.

## 2. Read status before changing it

- Use the available Jira MCP transition capability; discover the actual operation and schema if needed. Do not guess tool names, issue fields, or transitions.
- Read every matched issue's current status and available transitions before writing. Do not directly overwrite a Jira status field.
- Leave **Done** and **Cancelled** issues unchanged. Leave issues already **In Progress** or **In Review** unchanged to preserve real work; report these as already started rather than resetting them.
- For remaining incomplete tasks, transition eligible issues to **To Do**. If the Jira workflow does not offer that transition, do not force another status; report the available blocker and manual option.
- Verify each attempted transition by rereading the issue. Report failures explicitly; never say all tasks were updated if any were skipped or failed.

## 3. If Jira MCP is unavailable

Do not silently skip Jira or claim a status update. Provide a checklist grouped by Member A, B, and C with each confirmed issue key, current status if known, target status **To Do**, and manual steps:

1. Open the issue in the `CAMPUS` Jira project.
2. Confirm its summary and assignee match the day/member task.
3. Use the issue's available workflow action to transition it to **To Do**.
4. Reopen or refresh the issue and confirm the status changed.

If the exact issue key is not known, tell the user to find the issue by the task title in `CAMPUS` and verify the assignee before changing it. Never instruct a bulk transition over an unverified set of issues.

## 4. Report

Summarize the selected day and provide one row per planned task: member, confirmed issue key and summary, assignee, previous status, resulting status, and whether the transition was verified. Separate tasks already Done/Cancelled, already In Progress/In Review, changed to To Do, blocked, and not verifiable. List exact manual actions needed for anything not changed.

Do not evaluate member performance, edit other Jira fields, or claim work is complete merely because its issue status says Done.
