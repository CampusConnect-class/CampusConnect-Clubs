# CampusConnect agent skills

These project skills are versioned for team use:

- `campusconnect-end-of-day-review`: verify the day's assigned work for Members A, B, and C against task acceptance criteria, code, tests, Jira, and GitHub; apply only clear, bounded local fixes.
- `campusconnect-day-kickoff`: before work begins, verify the day's tasks for all members and move eligible, unstarted Jira issues to To Do.
- `campusconnect-day-task`: resolve a member/day, inspect existing work and blockers, use Jira transitions when available, implement the assigned tasks, and give the member an exact handoff checklist.

The day-task skill moves issues to In Progress when work begins and to In Review when implementation is ready for review. It marks an issue Done only after acceptance criteria pass, the PR is reviewed, and the changes are merged, as required by the shared contract.

## IDE locations

- GitHub Copilot: `.github/skills/`
- Cline and Claude Code: `.claude/skills/`

The matching `SKILL.md` files in these locations must stay identical. When updating a skill, edit both copies. Cline also supports `.cline/skills/`, but its documented `.claude/skills/` location lets the same copy work in Cline and Claude Code.

Use the skill name as a slash command where the IDE supports it, or describe the task in chat so the agent can select it. Cline and Claude Code users can enable project skills after opening the repository.
