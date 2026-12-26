# Demonstrate LoadLens

For the reproducible 22-account sports dataset, see [the local training generator](../loadlens-bk/DEMO.md). The five-account presentation below includes an administrator and uses a separate database. Never combine the two datasets.

## Prepare a dedicated environment

1. Use a dedicated Supabase project and FastAPI deployment with an empty LoadLens schema. Apply all migrations from the backend root with uv run --locked alembic upgrade head. Set APP_ENV=development there to enable the existing, explicitly labelled readiness demonstration rules. Configure the frontend origin, CORS and Supabase issuer as described in the backend setup.
2. In Supabase Auth, create and verify five synthetic adult accounts for Asha, Nila, the coach, the admin and the coach applicant. Record their Auth UUIDs and keep credentials out of code, slides and recordings. Seed before these accounts open onboarding. From the backend root, set LOADLENS_DEMO=1 and DEMO_DATABASE_URL to the dedicated demo migrator connection in the operator environment. Run the operator-only command.

   ```sh
   uv run --locked python -m scripts.seed_demo --confirm-dedicated-demo "$ASHA_ID" "$NILA_ID" "$COACH_ID" "$ADMIN_ID" "$APPLICANT_ID"
   ```

   The seed runs in one transaction and requires an empty profile table. The operator verifies the Auth identities. The profile foreign key rejects unknown Auth IDs. Start with a fresh dedicated deployment to replay the initial data.

3. On the frontend, point NEXT_PUBLIC_API_URL, SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY at those demo services. Set LOADLENS_DEMO=1 to display the banner. Run pnpm install and pnpm dev locally. Use pnpm build and pnpm start on HTTPS or localhost for the installation and offline segment.
4. Open separate browser profiles for Asha, the coach and the admin. Sign in normally. Keep Nila available in a fourth profile for the insufficient-data example. Check the Colombo date and open the heat advisor once before presenting.

## Present the workflows

| Step | Role and screen                          | Demonstration                                                                                                                                                                                                                                                                                         |
| ---- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Landing and sign-in                      | Show the banner and change language. Sign in as Asha and verify the athlete destination. Use a separate disposable mailbox to show actual registration verification and password reset.                                                                                                               |
| 2    | Athlete dashboard                        | Show the upcoming practice and daily shortcuts. Submit today's five wellness ratings, select team sharing if appropriate, then log a session with duration and RPE. Check both histories.                                                                                                             |
| 3    | Athlete analytics, readiness and reports | Show session load, EWMA, ACWR, wellness trends, completeness and an explanation from the real readiness result. Open an earlier week if the current week is sparse. Sign in as Nila to contrast insufficient history. Readiness supports coaching decisions and does not establish medical clearance. |
| 4    | Coach teams and risk dashboard           | Open Demo Falcons, compare Asha and Nila, acknowledge a flag and record a coaching adjustment or follow-up. Switch to Demo Tigers (empty). To show invitations, create a demo team, generate its code or QR, join as Nila, then verify membership on both sides.                                      |
| 5    | Coach session planner                    | Choose Colombo Demo Ground and assign Asha. Preview the session, change duration or RPE and request an updated preview. Compare current and projected workload. Save a draft, schedule it, and check it appears on Asha's dashboard. Link an actual log to a planned session after it takes place.    |
| 6    | Coach heat advisor                       | Compare two times tomorrow at Colombo Demo Ground. Show the hourly forecast, source, freshness and assessment. Empty policies produce UNKNOWN even if the weather loads. A provider outage also has a supported unavailable state. Show GO, CAUTION or STOP only with an applicable reviewed policy.  |
| 7    | Athlete pain report and coach inbox      | Submit a synthetic report, choose the intended team visibility, then acknowledge it and record a follow-up from the coach inbox. Check that admin pages and general notifications omit private details.                                                                                               |
| 8    | Coach reports and notifications          | Change the period and export a squad CSV. View actual notifications from earlier actions. Browser push requires Firebase and explicit browser permission.                                                                                                                                             |
| 9    | Installed athlete app                    | Let the offline shell prepare while signed in. Disable connectivity, queue a training or wellness entry, then reconnect and verify the accepted entry in server history.                                                                                                                              |
| 10   | Admin                                    | Show real counts and institution and team limits. Approve Coach Applicant Demo and find the audit event. Request deletion from a separate disposable account to show the review queue. Leave final erasure to the existing operator workflow. Confirm that the athlete cannot open /admin.            |

## Verification

Run the read-only demonstration smoke test on desktop and mobile, with the banner enabled and before approving the seeded coach applicant. Supply the demo SUPABASE_URL and short-lived encoded Supabase SSR cookies in DEMO_TEST_ATHLETE, DEMO_TEST_COACH and DEMO_TEST_ADMIN. Treat cookie values as credentials.

```sh
pnpm exec playwright test demo-live.spec.ts
```

Run the feature-specific suites and use the walkthrough to verify writes, email delivery, Firebase push and offline synchronization in the presentation environment. The demo banner labels the environment. It does not change authorization, forecasts, analytics or API responses.
