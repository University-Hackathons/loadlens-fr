# LoadLens frontend

Next.js App Router with strict TypeScript, Tailwind CSS v4, shadcn/ui and pnpm. Public pages run independently. Accounts and workspaces use Supabase Auth and FastAPI.

For production setup, see the [Vercel deployment guide](VERCEL.md).

## Local development

Use Node.js 24 and pnpm 11.25.0 (pinned in `package.json`). If pnpm is missing and Corepack is available, run `corepack enable pnpm`.

```sh
pnpm install --frozen-lockfile
test -f .env.local || cp .env.example .env.local
pnpm dev
```

Open [localhost:3000](http://localhost:3000) and check the LoadLens landing page, section links and sign-in flow. Change the system color scheme to check light and dark mode.

Set `NEXT_PUBLIC_API_URL` to the public FastAPI base, including the version prefix, e.g. `http://localhost:8000/api/v1`. This example assumes a local backend on port 8000. The client validates the URL on first use. Restart dev after changes. Set it before building for deployment because Next.js embeds public values in the browser bundle. Never include credentials.

## Template routes

| Path                           | Purpose                                                                                 |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| `/`                            | Public landing page and navigation in `src/components/landing/`                         |
| `/login`, `/register`          | Shared form presentation in `src/features/auth/auth-form.tsx`                           |
| `/auth`, `/auth?mode=register` | Template entry points for sign-in and registration in `src/components/auth/components/` |
| `/athlete`                     | Athlete navigation with training and recovery                                           |
| `/coach`                       | Coach navigation with team and sessions                                                 |
| `/admin`                       | Admin navigation with users and teams                                                   |

## Authentication setup

Use the same Supabase project for Auth and FastAPI's database. Set `SUPABASE_URL` to the project origin and `SUPABASE_PUBLISHABLE_KEY` to its publishable key in `.env.local`. Use HTTPS in production. Keep service-role and database credentials out of the frontend. Enable email confirmation, disable anonymous accounts, and select ES256 or RS256 signing keys. In Supabase Auth, both **Confirm signup** and **Reset password** email templates must display the numeric code, for example `<p>Your LoadLens code is {{ .Token }}</p>`. The forms accept 6–10 digits. The default link-only templates will not work.

Follow the backend repository's `AUTH.md` for the issuer, grants, migration and review commands. Point `NEXT_PUBLIC_API_URL` at that backend before building. Supabase SSR maintains HttpOnly cookies and refreshes sessions through `src/proxy.ts`. Use private, uncached responses for authenticated routes and forward all Set-Cookie headers. No client-side Supabase SDK instance or localStorage token is needed.

- Register at `/register`, enter the email and confirmation code at `/verify` or request another via `/resend`. A verified user without a profile completes `/onboarding`. Only display name, requested account type and language are used as form defaults. User metadata never grants access.
- Bootstrap uses `POST /api/v1/auth/bootstrap` with display name, language, age band, coaching application and policy v1. Review the localized consent wording with the programme owner before deployment. Under-18 athletes need recorded guardian permission. Adult coach applicants need operator review. Both see `/pending` until approved. Administrator privileges are provisioned separately.
- `/dashboard` uses `GET /api/v1/auth/me` and follows the server's status and role. Each workspace requests `?workspace=athlete`, `coach` or `admin`. Scope every future data endpoint independently on FastAPI. `/settings` saves name and language with `PATCH /api/v1/users/me`. The header language switcher is a device preference.
- Use `/forgot-password` and `/reset-password` with the recovery code and a new password. Sign in again after the change. Sign out from the profile menu.

The shared layout in `src/app/(ui)/` provides sidebar state. `src/lib/navigation.ts` defines the role links for the desktop sidebar and mobile tabs. Test at the 768px breakpoint and use the sidebar button or Ctrl/Cmd+B on desktop to collapse the sidebar. The public header switches to a menu below 1024px.

The template uses Base UI components with shadcn/ui, Lucide icons, Motion, and Tailwind v4 tokens in `src/app/globals.css`. The language selector persists English, Sinhala or Tamil in a cookie. Keep message keys synchronized with `src/i18n/en.ts`. The `@/*` alias resolves to `src/*`.

## Team management

Use `/coach/team` with an approved coach account and `/athlete/teams` with an active athlete account. The backend must have the team migrations applied and `TEAM_FRONTEND_ORIGIN` set to the frontend origin. See the backend repository's `TEAMS.md` for the API and migration instructions.

To verify manually, create a team as a coach, add a venue, then generate an invitation. Open the invitation in a separate browser session as an athlete, confirm the join and check the team and coach details. Refresh the coach roster, then confirm leaving as the athlete or removing the athlete as the coach.

Invitation codes are visible on the page that generated them. Copy the code or link before navigating away, or regenerate the invitation to replace it. Regeneration invalidates prior codes, links and QR codes for the team.

The live Playwright workflow requires disposable, active coach and athlete accounts. Configure `TEAM_COACH_EMAIL`, `TEAM_COACH_PASSWORD`, `TEAM_ATHLETE_EMAIL` and `TEAM_ATHLETE_PASSWORD` in the test process and run `LOADLENS_TEAM_E2E=1 pnpm exec playwright test teams-live.spec.ts`.

## Athlete training log

Open the athlete dashboard and choose **Log training**. Pick a duration and effort rating, then save. Practice and the current Sri Lanka time are the starting values. Expand the session details to change the date, add notes or link an assigned planned session. Use training history to filter by activity and date, edit a session or confirm deletion.

The API requires migrations `0005_training_logs` and `0006_training_plans`. No additional application environment variables are needed. Use an isolated athlete account to run `LOADLENS_TRAINING_E2E=1 pnpm exec playwright test training-live.spec.ts` with `TRAINING_ATHLETE_EMAIL` and `TRAINING_ATHLETE_PASSWORD` in the test process.

## Daily wellness check-in

From the athlete dashboard, open **Daily wellness check-in**, choose five ratings and save. The Recovery tab shows today's status, the option to update it, and 7- and 30-day history and trends. Missing days are shown separately. New and updated check-ins from this screen are private. Notes are optional.

Apply backend migration `0007_wellness_logs` before starting the app. The wellness API uses the existing API and Supabase configuration. Today is based on the athlete's profile timezone, which defaults to Asia/Colombo.

For browser verification, use two fresh test athletes and set `WELLNESS_EMAIL_DESKTOP`, `WELLNESS_PASSWORD_DESKTOP`, `WELLNESS_EMAIL_MOBILE` and `WELLNESS_PASSWORD_MOBILE` in the test process. Run `LOADLENS_WELLNESS_E2E=1 pnpm exec playwright test wellness-live.spec.ts`.

## Athlete load and recovery analytics

Use **Training load and recovery** on the athlete dashboard to inspect daily charts and the seven-day summary ending on the selected date. The data tables list the backend values and availability states. Dates follow the athlete profile timezone. Confirm rest only for a day with no training. Logging training on that date replaces the rest observation.

Apply backend migration `0008_analytics` before running this feature. The frontend uses the existing API and Supabase configuration. See the backend's `ANALYTICS.md` for the calculation rules and data-quality definitions.

## Athlete readiness

The athlete dashboard shows the latest readiness summary. **Readiness history** opens the full assessment, data completeness, metric explanations and reconstructed history. Green means the available rules found no current coaching flags. The screen gives no medical clearance.

Apply backend migration `0009_readiness` before using the feature. The existing API and Supabase settings are enough for the frontend. In production, readiness remains unavailable until the backend ships reviewed rules. Development demonstration rules are labelled and have no established clinical validation.

For coach dashboards and session planning, use `ReadinessBadge`, `ReadinessSummary`, `TriggeredIndicators`, `DataCompleteness` or `ReadinessHistory` from `src/features/readiness/components.tsx`. Convert the authorized response with `presentAssessment`. The team-readiness actions require both athlete and team IDs and rely on FastAPI to enforce ownership and sharing.

## Athlete dashboard overview

Sign in as an athlete and open `/athlete`. The overview uses `GET /api/v1/dashboard/athlete` for team memberships, readiness, wellness status, weekly load, the last 14 days of trends, recent sessions and upcoming assigned sessions. The daily actions open the existing wellness, training and readiness screens. Choose a team and select **Open team** to open that team's details. Notifications and injury reporting stay hidden until their workflows are available.

No migration or application environment variable is added by the dashboard. The existing schema through migration `0009_readiness` is required. To verify manually, compare a new athlete's empty dashboard with a populated one, then save a wellness check-in and return to confirm the completion status changes.

## Application conventions

- Keep feature modules in `src/features/`, shared hooks in `src/hooks/`, helpers in `src/lib/`, types in `src/types/` and messages in `src/i18n/`.
- `src/providers/app-providers.tsx` supplies TanStack Query and class-based system theme support through next-themes.
- Import `apiRequest` and `ApiError` from `@/services/api`. Pass a relative endpoint path, a Zod response schema and optional fetch options. Use `z.void()` for empty responses. For JSON writes, supply a serialized body and the JSON content type. Forward the query's abort signal for cancellation.
- Handle errors by `kind` and HTTP `status` (including 401 and 403). Response bodies stay out of error messages. The query provider retries network and 5xx failures up to twice. Endpoint schemas can be synchronized with OpenAPI as endpoints are added.

## Checks

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium --only-shell
pnpm test:e2e
```

Use `pnpm format` to apply Prettier and `pnpm test:watch` during development. Playwright starts its own server on 127.0.0.1 port 3100. Locally it uses dev mode. GitHub Actions runs the browser checks against the production build. On a new Linux machine, add `--with-deps` to the browser installation command if system libraries are missing. To serve the production build manually, run `pnpm start` after `pnpm build`.

### Live authentication tests

Use only an isolated local Supabase Auth instance with FastAPI connected to its database. Use a short JWT lifetime (e.g. 130 seconds), allow email signup and send both code templates to SMTP at 127.0.0.1 port 12525. Ensure test rate limits allow repeated signup and recovery. Start `python3 tests/otp_inbox.py` in a separate terminal, then run `LOADLENS_AUTH_E2E=1 pnpm exec playwright test auth-live.spec.ts --project=chromium --workers=1`. The suite creates disposable @example.test accounts. Destroy the test database afterwards. Normal CI runs public and anonymous route tests without any external credentials.

### Coach risk dashboard

Sign in as an approved coach and open `/coach`. Choose a team, scan the priority alerts, or search the roster by name and filter by readiness. Select an athlete to see the available readiness reasons, logging coverage and 14 days of training-load and wellness trends. Confirm an acknowledgement, record an adjustment, then add a dated follow-up. Refresh the page to confirm the records persist. Switch teams and verify the previous team's athlete details are unavailable under the new team's URL.

Apply backend migration `0010_coach_risk`. The dashboard uses the existing `NEXT_PUBLIC_API_URL`, `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` settings. Team and athlete paths are checked by FastAPI. For example, wellness notes are excluded and private observations use the same availability state as missing observations. Team-wide upcoming sessions and heat safety require coach-scoped backend support.

For the live Playwright workflow, seed separate disposable desktop and mobile coaches. Give each coach a Falcons team with one athlete named Asha Player whose team-visible data produces an amber flag, plus an empty Tigers team. Pass fresh encoded Supabase SSR test-session cookie values as `COACH_RISK_SESSION_DESKTOP` and `COACH_RISK_SESSION_MOBILE` to the test process. Run `LOADLENS_COACH_RISK_E2E=1 pnpm exec playwright test coach-risk-live.spec.ts`.

### Heat safety advisor

Open **Heat** in the coach workspace or use **Open heat advisor** in the selected team's dashboard. Choose a venue, date and local start time, then select **Check forecast**. Compare the returned hourly weather and available alternative times. The weather card shows forecast retrieval time and Open-Meteo attribution. Any guidance shown comes from the backend's reviewed venue policy.

Apply backend migration `0011_heat`. The advisor uses the existing frontend API and Supabase settings. It reads `GET /api/v1/heat/assessment` to check conditions without writing to assessment history. Configure `HEAT_POLICIES` only on the backend after local review. The backend also supports `WEATHER_CACHE_SECONDS` and `WEATHER_TIMEOUT_SECONDS`. See the backend's `HEAT.md` for provenance, thresholds and operational details.

Forecast data and the estimated shade heat index are distinct from measured on-site conditions. The API currently has no on-site measurement feed. Missing, stale and unapproved forecast advice appears as UNKNOWN. An official closure can still return STOP.

To verify manually, add a venue to an owned team, select a future start, and open an alternative time. Check that the reported time uses the venue's timezone and that an unavailable forecast never shows GO. For the live browser suite, seed a coach for each project with the `A Review Field`, `B Stale Field` and `C Unavailable Field` venue fixtures. Set `HEAT_SESSION_DESKTOP` and `HEAT_SESSION_MOBILE` to disposable encoded Supabase SSR session cookies and `HEAT_FIXTURE_DATE` to the venue-local date with GO at 09:30, CAUTION at 10:30, STOP at 11:30 and incomplete forecast inputs at 12:30. Seed a stale and an unavailable current forecast for the other two venues. Run `LOADLENS_HEAT_E2E=1 pnpm exec playwright test heat-live.spec.ts`.

### Coach session planner

Open **Sessions** in an approved coach's sidebar and select an owned team. Switch between week and month calendars, create a session, select a venue and the venue's local date and time, then choose athletes. Individual duration and expected RPE overrides use the session defaults when left blank. Select **Update what-if preview** after changes to compare actual team-visible workload with backend estimates for the proposed session. Review the venue heat forecast separately. Save a draft, publish it by scheduling, reopen to edit, or confirm cancellation.

The planner uses the `/api/v1/planned-sessions` calendar, create, edit, cancellation and preview endpoints. Apply migration `0012_planner` and keep the existing frontend API and Supabase settings. See backend `PLANNER.md` for projection details and authorization.

Assigned athletes see published upcoming sessions and effective duration/RPE estimates on their dashboard. They can select a planned session in the training log form and enter the actual duration, effort and date. Linking a team plan shares only the session metrics with that team. Athlete notes stay private. Cancelled and draft plans are excluded from upcoming assignments.

For browser verification, use disposable desktop/mobile coach and athlete accounts in a team named Falcons, with a venue and an active athlete named Asha Player. Configure `PLANNER_DESKTOP_COACH`, `PLANNER_DESKTOP_ATHLETE`, `PLANNER_MOBILE_COACH`, and `PLANNER_MOBILE_ATHLETE` as encoded Supabase SSR cookies, with `PLANNER_FIXTURE_DATE` as a future venue-local date. Run `LOADLENS_PLANNER_E2E=1 pnpm exec playwright test planner-live.spec.ts`.

### Private pain and injury reporting

Athletes can open **Report pain** from the athlete dashboard or **Reports** in the navigation. Store a self-report with explicit consent, a body area, self-reported severity, onset date and an optional personal description. The report starts private. From personal history the athlete can update severity and status, share limited structured fields with one team's authorized coach, revoke sharing, close or delete a report. The private description stays athlete-only.

Coaches open **Private report inbox** from the coach dashboard or **Reports** in the navigation, select an owned team, acknowledge a shared report and record a follow-up action with an optional note visible to that athlete. The backend controls visibility and returns only a minimal authorized pain flag to the readiness engine. Report details are absent from ordinary team pages and generic notification previews.

Apply backend migration `0013_injuries`. The backend uses `INJURY_RETENTION_DAYS` (default 90) to configure new-report expiry. No additional frontend environment variables are required. Schedule the backend retention purge as described in `INJURIES.md`. Review local safeguarding, consent and translated emergency wording before deployment.

For manual verification, create a personal report, confirm it remains absent from the coach inbox, explicitly share it, acknowledge it as coach and save a follow-up. Return as the athlete to update the severity, stop sharing and close the report. Verify coach access has ended. For the automated browser workflow, configure isolated adult athlete and coach accounts for desktop and mobile, each with an owned Falcons team, an empty Tigers team and an active athlete named Asha Player. Set `INJURY_DESKTOP_COACH`, `INJURY_DESKTOP_ATHLETE`, `INJURY_MOBILE_COACH`, and `INJURY_MOBILE_ATHLETE` to disposable Supabase SSR session cookies. Run `LOADLENS_INJURY_E2E=1 pnpm exec playwright test injury-live.spec.ts`.

### Notifications and browser push

Open the notification bell in a signed-in workspace or visit `/notifications`. The inbox and unread count use FastAPI. Preferences control notification categories, the daily wellness reminder hour in the profile timezone, and browser push. In-app notifications remain available when push is blocked, unavailable, or disabled.

Apply backend migration `0014_notifications` and run the notification scheduler as described in the backend's `NOTIFICATIONS.md`. Browser push additionally requires a Firebase web application, its public VAPID key, and the five `NEXT_PUBLIC_FIREBASE_*` variables in `.env.example`. The private service-account file belongs only to the backend delivery worker (`FCM_CREDENTIALS_FILE`). Browser permission is requested from the inbox's **Enable on this browser** button. Push uses the shared root service worker `/sw.js`; future PWA caching and offline handlers must be added to that same worker. The worker navigates to the protected inbox and accepts no notification deep links or private data.

To verify manually, sign in to an athlete account with pending reminders, open the bell and follow a notification. Confirm the unread count changes, mark it unread, and mark all as read. Change the reminder hour, refresh, and confirm it persists. Block browser notifications in browser settings and confirm the inbox still works. With a configured Firebase project, explicitly enable push, verify the current device is listed, send a scheduled reminder, then sign out and verify the session's subscription is gone.

For live browser tests, seed two isolated athlete accounts with two unread notifications each, one being a wellness reminder. Set `NOTIFICATIONS_SESSION_DESKTOP` and `NOTIFICATIONS_SESSION_MOBILE` to their encoded Supabase SSR session cookies and run `LOADLENS_NOTIFICATIONS_E2E=1 pnpm exec playwright test notifications-live.spec.ts`.

### Installable offline app

Serve the production build over HTTPS (or localhost). The manifest supplies the LoadLens name, standalone display mode and regular/maskable icons. The browser may offer **Install LoadLens** in the workspace. On supported browsers without that prompt, use the browser's install or Add to Home Screen menu.

Sign in as an active athlete and open the workspace once while connected. This prepares the anonymous offline shell and establishes that account as the local offline owner. Use **Offline logging** in the workspace or open the installed app while disconnected. The connection indicator and pending count remain visible. Offline forms store the session time, activity, duration and RPE, or the daily check-in date and five ratings in IndexedDB (Dexie). Private notes, injury reports, planned-session/team associations and credentials are excluded. Pending payloads are scoped by the verified profile UUID; acknowledged receipts retain only queue metadata and are pruned after seven days.

One root service worker, `/sw.js`, owns the anonymous shell and hashed static application assets as well as Firebase Messaging. It never stores authenticated page HTML, RSC responses or API responses in Cache Storage. The offline shell has no account information in its cached HTML. Browser push permission continues to require the existing explicit opt-in. Foreground synchronization runs on reconnect, focus, periodic checks and manual retry; it uses the server-side Supabase session and the backend's `POST /api/v1/sync/batch` endpoint.

Apply backend migration `0015_sync` before deploying this frontend. The existing API and Supabase environment variables are sufficient. No additional PWA secrets are required. The backend rejects account mismatches and stale versions and deduplicates each client UUID. When a day already exists, review the current online check-in beside the queued ratings and explicitly choose to replace those ratings, or discard the local draft. Online notes and sharing choices are preserved. A rejected draft can be discarded and entered again after correction.

On a shared device, sign out before handing it to another person. Sign-out asks for explicit confirmation before discarding any unsynced records. Cancel to retain them and retry. While offline, **Lock offline records** removes local access until the account can be verified online again. Expired sessions pause synchronization; logging in as another user does not expose or synchronize a previous account's queue. Offline access relies on the last verified browser account, so use a trusted browser profile and operating-system lock.

For manual verification, open the production app, wait for the service worker to activate, disable connectivity, submit a session and a wellness check-in, then refresh. Restore connectivity and confirm the pending count drops and server history contains one entry per accepted UUID. Seed a competing wellness check-in to exercise conflict resolution. Test sign-out cancellation with a pending record and sign in with a different account.

The live Playwright workflow uses isolated desktop and mobile athlete accounts. Set `OFFLINE_DESKTOP`, `OFFLINE_MOBILE`, `OFFLINE_SWITCH_DESKTOP`, `OFFLINE_SWITCH_MOBILE`, `OFFLINE_OTHER_DESKTOP` and `OFFLINE_OTHER_MOBILE` to encoded Supabase SSR test-session cookies; the first two athletes need an existing wellness check-in for today. Optional `OFFLINE_EXPIRED_DESKTOP` and `OFFLINE_EXPIRED_MOBILE` contain expired sessions for the corresponding switch athletes. Set `OFFLINE_LOGOUT_DESKTOP` and `OFFLINE_LOGOUT_MOBILE` to separate revocable test sessions for the sign-out checks. Run `LOADLENS_OFFLINE_E2E=1 pnpm exec playwright test offline-live.spec.ts` against the production build.

## Demonstration

Follow the [seeded demonstration guide](DEMO.md) to prepare a dedicated environment, verify the three role workspaces, and present the main workflows.
