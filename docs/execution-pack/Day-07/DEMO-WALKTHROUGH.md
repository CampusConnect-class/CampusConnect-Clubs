# CampusConnect demonstration walkthrough

This outline prepares the three feature segments. Use the production deployment
only after its URL, environment and demo accounts have been verified. Otherwise,
use a local environment with seeded development data. Never show or share
passwords, database URLs, or authentication secrets.

## Preparation

- Confirm the deployed URL or start the local app using the README setup.
- Confirm student and club-officer demo accounts work; do not put their
  credentials in this document or in source control.
- Seed at least one published club and one draft club for the officer segment.
- Keep a student account with one pending request and one approved membership
  when the environment supports that setup.
- Open the repository's Actions page and the final PR checks in separate tabs.
- If a production check is blocked, say so plainly and demonstrate only the
  verified local behavior.

## Suggested walkthrough

### Member A — discovery

1. Open the public directory and browse the published clubs.
2. Search or filter by category, open a club profile, and show its details.
3. Point out the responsive layout and explain the owned discovery component
   and its API integration.

### Member C — accounts and memberships

1. Show registration, sign-in and sign-out using the student demo account.
2. Request a published club, show the resulting feedback and the request in
   My Clubs.
3. Show duplicate prevention and, if the account has an eligible request,
   demonstrate withdrawal.
4. Explain the membership state rules and the tests that cover them.

### Member B — club management

1. Sign in with the club-officer demo account and open `/dashboard`.
2. Show that only the officer's clubs appear, with status and pending-request
   counts.
3. Create or edit a club profile; publish a draft and archive a published club.
4. Open a club's member-management page, approve or reject a pending request,
   and show the approved roster.
5. Explain the ownership checks, status validation, and API/component tests.

### CI and close

1. Open the actual Actions run for the final PR and show its completed checks.
2. If demonstrating a failure, use a real recorded failure and its logs; do not
   create a failure on the shared branch just for the demo.
3. Explain how the failed job and first failing step identify the next
   investigation point.
4. Close by stating the MVP boundary: club discovery and membership are in
   scope; event creation, calendars and registration are not.

Each member should rehearse their own segment and be ready to describe one
verified implementation detail, its test evidence, and a real issue encountered
and resolved. Do not claim a production flow passed unless it was exercised on
the production deployment.
