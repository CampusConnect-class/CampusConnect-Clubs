# Day 7 submission evidence

This is a verified local evidence snapshot, not a claim that production
acceptance or the final submission is complete. Update it after the remaining
deployment, review, merge, and demo checks are performed.

## Repository and change state

- Repository: [CampusConnect-class/CampusConnect-Clubs](https://github.com/CampusConnect-class/CampusConnect-Clubs)
- Working branch: `feature/CAMPUS-48-club-officer-management`
- Base commit: `34e266e` (`origin/main` matched this commit when checked).
- Commit: `2849953` (`feat(CAMPUS-48): add club officer management dashboard`).
- Evidence update commit: `214d831` (`docs(CAMPUS-76): record submission evidence and blockers`).
- PR: [#40](https://github.com/CampusConnect-class/CampusConnect-Clubs/pull/40),
  open against `main`; Member A was requested for review. Both GitHub Actions
  `Validate application` checks passed for commit `214d831`. Later local
  changes remove the unavailable password-reset link and record the production
  smoke failure; push these changes and re-check CI. The PR is not merged.

## Local validation

| Check | Result |
| --- | --- |
| `npm test -- --ci --runInBand` | Passed: 35 suites, 177 tests |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed with 0 errors and 2 existing warnings in `jest.config.ts` and `src/app/api/auth/register/route.test.ts` |
| `npm run build` | Passed; Next.js generated the dashboard, member-management page, and status API routes |
| `npm test -- --ci --runInBand src/app/login/page.test.tsx` | Passed: 10 tests; verifies the unavailable password-reset link is no longer shown |
| Isolated Playwright E2E run | Passed: homepage, dashboard sign-in gate, and member-management sign-in gate (3 tests) |
| PR preview browser attempt | Blocked before the app loaded: Vercel deployment protection redirected all 3 tests to Vercel login. No CampusConnect page was exercised by this attempt. |
| Production public smoke check | Homepage loaded, but the club listing failed: `GET /api/clubs` returned HTTP 500 (`INTERNAL_ERROR`, “Unable to load clubs”), and the page displayed its retryable error state. The browser reported two failed resource loads. |
| Production session check | Anonymous `GET /api/auth/session` returned `null`; authenticated flows were not tested. |
| `git diff --check` | Passed in final local review |

The E2E run used an ephemeral local test secret and a separate local port. It
did not sign in with a real account, access MongoDB, or exercise production.
The preview attempt used the Vercel URL from PR #40's deployment comment; the
preview is not a production deployment.

## Jira tracking snapshot

- `CAMPUS-68` (integration testing), `CAMPUS-75` (demonstration), and
  `CAMPUS-76` (submission evidence) are **In Progress**. Comments record local
  evidence and remaining limits.
- `CAMPUS-69` (integration fixes), `CAMPUS-72` (production configuration), and
  `CAMPUS-74` (production verification) are **In Progress**. Comments record
  the observed production API failure and the required investigation. No Jira
  issue is marked Done based on local-only checks.

## Production and submission evidence

| Requirement | Evidence/status |
| --- | --- |
| Production URL and public smoke test | URL supplied: [campus-connect-clubs.vercel.app](https://campus-connect-clubs.vercel.app/). Homepage loads, but published-club listing fails with HTTP 500. The API returns a generic error; root cause is not available from the public response. |
| Production MongoDB/Auth.js configuration | Owner reports `MONGODB_URI`, `AUTH_SECRET`, and `AUTH_TRUST_HOST=true` are configured. Values were not inspected. Vercel auto-detects its host in Auth.js; the project README says `AUTH_TRUST_HOST=true` is for local development or a trusted self-hosted proxy and is not needed on Vercel. The database error still needs Vercel function logs and environment-scope/network verification. |
| Authenticated officer and student flows | Not verified against a connected database or production accounts. |
| Screenshots and live demonstration | Not captured; the walkthrough is prepared in [DEMO-WALKTHROUGH.md](./DEMO-WALKTHROUGH.md). |
| Review, merge, and branch CI | PR #40 is open with Member A requested; both checks passed on commit `214d831`. Review and merge are pending, and the later local updates need to be pushed and rechecked. |
| Final contribution links and submission package | Pending the PR, review/merge, production evidence, and human demo. |

## Remaining handoff

1. An authorized deployment owner must inspect Vercel function logs for the
   production `GET /api/clubs` 500 and verify that `MONGODB_URI` is set in the
   Production environment and that MongoDB Atlas permits the Vercel connection.
   Do not paste secret values into Jira or this repository.
2. With authorized student and officer demo accounts, run the production
   discovery, authentication, membership, club-management, and authorization
   checks. Record actual results and capture approved screenshots.
3. Rerun integration testing after the production database issue is resolved.
   Fix reproducible defects and rerun affected checks.
4. PR #40 is open and both required checks passed on commit `214d831`; Member A
   review and merge by an authorized non-author are still required.
5. Each member should deliver their own walkthrough segment using the outline;
   record the live demo outcome only after it happens.
