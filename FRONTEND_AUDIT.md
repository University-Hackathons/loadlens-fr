# Frontend quality and integration audit

## Scope and approach

The audit used the production Next.js build, Chrome desktop and Pixel-class mobile emulation, and isolated accounts in disposable FastAPI and PostgreSQL services. Backend fixtures generated normal SSR session cookies for protected browser tests. Login through a hosted identity provider requires a separate Supabase Auth deployment and test inbox.

| Area                                   | Checks                                                                                                                                                                                                                                                                                |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public pages and authentication        | Landing navigation and anchors, theme persistence, language persistence and font loading, public and authentication pages at 320 px, rejected registration input, password toggle by keyboard, safe invitation handling, and signed-out redirects from the protected route inventory. |
| Athlete, coach and admin navigation    | Each configured workspace link, unknown workspace sections, role guards, three-role seeded smoke test, and horizontal overflow.                                                                                                                                                       |
| Athlete forms                          | Team invitation lifecycle, training double submission and CRUD, wellness validation and editing, current-day state, and private pain reporting.                                                                                                                                       |
| Coach and admin                        | Team creation and roster, coach-risk filters and scoped access, request acknowledgement, scheduling and what-if workload preview, and admin approval and audited account status actions.                                                                                              |
| Charts                                 | Missing-value rendering and rest-day distinction in Playwright, unit coverage for metric presentation, and separate backend contract tests for analytics and reports.                                                                                                                 |
| Offline and sensitive data             | Worker installation and anonymous shell cache, simulated connection loss, retry of the same submission, conflict resolution, no-session handling and cross-account isolation. Coach access to shared reports was exercised with disposable records.                                   |
| Notifications                          | Signed-out inbox, service worker privacy and no permission prompt on landing.                                                                                                                                                                                                         |
| Basic accessibility and request volume | Auth keyboard interaction, accessible names in role-based locators, opaque text token contrast in light and dark modes, and removal of eager route prefetch from protected workspace navigation.                                                                                      |

## Changes

- Unknown athlete and coach subroutes return the not-found page after the role check, matching admin behavior.
- Destructive actions now have explicit text color tokens in both themes. The light red background was adjusted to retain contrast.
- Authenticated sidebar and bottom navigation links opt out of eager Next.js prefetching.
- Playwright now exercises the signed-out route inventory, desktop and 320 px workspace navigation, the three locales, keyboard behavior, invalid athlete registration, and contrast. Existing workflow tests use current accessible labels. The team and training specs can use device-specific disposable sessions.

## Reproduce

Run linting, TypeScript checks, unit tests and the production build from the frontend repository. Use seeded accounts and the fixture variables in the spec files for live tests. Team invitation tests require TEAM_FRONTEND_ORIGIN on FastAPI to match the browser origin.

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
CI=1 pnpm exec playwright test --reporter=line,html,junit
```

Use the [seeded demonstration guide](DEMO.md) for account setup and workflows. Keep SSR sessions and email verification codes out of artifact uploads. The audit adds no database migration, API endpoint or runtime environment variable.

## Recorded results

| Run                                                                     | Result                                                           | Report                                                                                                                                 |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint and TypeScript                                                   | Passed                                                           | [ESLint](test-results/frontend-audit-checks/lint.log) and [TypeScript](test-results/frontend-audit-checks/typecheck.log)               |
| Frontend unit tests                                                     | 125 passed                                                       | [JUnit](test-results/frontend-audit-checks/unit.xml)                                                                                   |
| Production Turbopack build                                              | Passed                                                           | [Build log](test-results/frontend-audit-checks/build.log)                                                                              |
| Backend chart, heat, reporting, coach-risk, admin and sync contracts    | 25 passed                                                        | [Pytest log](test-results/frontend-audit-checks/backend.log)                                                                           |
| Initial Chrome desktop and mobile suite                                 | 54 passed, 10 failed, 26 skipped                                 | [HTML](test-results/frontend-audit/html/index.html) and [JUnit](test-results/frontend-audit/junit.xml)                                 |
| Focused production rerun                                                | 32 passed. The two chart fixture failures were rerun separately. | [HTML](test-results/frontend-audit-recheck/html/index.html) and [JUnit](test-results/frontend-audit-recheck/junit.xml)                 |
| Corrected chart fixture and rest-day assertion                          | 2 passed                                                         | [HTML](test-results/frontend-audit-charts/html/index.html) and [JUnit](test-results/frontend-audit-charts/junit.xml)                   |
| Dashboard loading, failure and retry                                    | 2 passed                                                         | [HTML](test-results/frontend-audit-loading-recheck/html/index.html) and [JUnit](test-results/frontend-audit-loading-recheck/junit.xml) |
| Notification denial, preferences, and expired-session offline isolation | 4 passed                                                         | [HTML](test-results/frontend-audit-notifications/html/index.html) and [JUnit](test-results/frontend-audit-notifications/junit.xml)     |

The focused rerun passed team joining, wellness create and update, training duplicate prevention and editing, planner preview and cancellation, role navigation, contrast, and admin actions on desktop and mobile. Separate chart reruns passed after the fixture included enough confirmed rest days to produce an undefined monotony value. The initial suite passed private pain reporting, coach-risk review, offline duplicate retry and conflict resolution, and local account isolation. Reports are kept in the ignored test-results directory.

## Remaining coverage

- The opt-in Supabase lifecycle suite covers athlete registration, verification, recovery, invalid credentials, and real token refresh, but requires a disposable Auth deployment and OTP inbox. Validation and protected-route behavior are available without it.
- The simulated browser denial state and notification preferences passed. Real Firebase delivery and browser permission grants require a configured push project. Live weather threshold scenarios require approved policy fixtures. These require environment-specific runs.
- Keyboard and contrast checks cover selected interactions and theme tokens. A screen reader pass, exhaustive label and color-state review, real iOS and Android installation, additional browsers, and production RUM or load testing remain outstanding.
- Browser checks exercise representative chart states and backend result display. They do not exhaust every report period, tooltip, viewport, form input combination or language-by-role combination.
