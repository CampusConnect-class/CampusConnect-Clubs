# CAMPUS-70 — CI Workflow Verification

- **Workflow file:** `.github/workflows/ci.yml`
- **Base commit (`origin/main`):** `74fedd5`
- **Triggers:**
  - `push` (`branches-ignore: [main]`)
  - `pull_request` (`branches: [main]`)
- **Runner:** `ubuntu-latest`, Node.js `22`, `npm ci`

## Pipeline Steps Verified
1. `npm run lint` — passed locally (0 errors, 2 warnings).
2. `npm run typecheck` — passed locally (0 errors).
3. `npm test -- --ci` — passed locally (21 suites, 97 tests).
4. `npx playwright install --with-deps chromium` & `npm run test:e2e` — configured in CI (`ubuntu-latest`); local Windows environment does not have the Playwright Chromium binary installed.
5. `npm run build` — configured in CI (`ubuntu-latest`); local OneDrive-synced `.next` directory experienced `EBUSY`/`EPERM` file-lock errors.

Pushing this branch triggers the full GitHub Actions `CI` workflow on `ubuntu-latest`.
