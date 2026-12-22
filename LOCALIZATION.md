# Localization

LoadLens supports English (`en`), Sinhala (`si`) and Tamil (`ta`). The App Router uses next-intl with cookie-based locale selection so existing URLs and invitation links work in every language. The public selector saves a browser preference. Signed-in changes also persist through `PATCH /api/v1/users/me`. Onboarding submits the selected language alongside the new profile. The account language is restored when signing in.

Shared dictionaries are in `src/i18n`. Feature dictionaries live beside their components in `copy.ts` and use typed English, Sinhala and Tamil rows. Use named ICU arguments for new interpolated messages. Format display dates with the Sri Lankan locale and the activity's relevant timezone. Keep wire timestamps, enum keys, user-entered content and identifiers in their original form.

The app self-hosts Noto Sans Sinhala and Noto Sans Tamil. They also cover language names in the selector when the current page is English. The offline worker warms the font assets referenced by the public shell.

## Human review pending

Sinhala and Tamil wording for the following areas needs native-language and domain review before production use.

| Area                             | Catalogs                                               | Review focus                                                                          |
| -------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Readiness and training analytics | readiness, analytics, coach-risk and athlete-dashboard | Risk wording, missing observations, thresholds, and limits of interpretation          |
| Heat safety                      | heat and session-planner                               | Official closures, estimate uncertainty, rest and hydration wording, and cues to stop |
| Wellness and injury reporting    | wellness and injury                                    | Rating scales, urgency, privacy and consent, reporting and return-to-play wording     |
| Age and guardian consent         | shared auth dictionaries                               | Age thresholds, assent, guardian permission and approved policy wording               |

Record the reviewed terms, catalog revision, reviewer and date. The in-app health and safety notice identifies translations that are awaiting review.

## Verification

Run `pnpm test` to check dictionary coverage and ICU arguments. Run `pnpm exec playwright test localization.spec.ts` to check public language switching, validation, local fonts and mobile width. Set `LOCALIZATION_SESSION_DESKTOP` and `LOCALIZATION_SESSION_MOBILE` to independent disposable active-athlete SSR session cookies to enable the API persistence checks. These checks change the language on the test accounts.

There are no localization-specific environment variables or database migrations. Use the existing API and Supabase configuration.
