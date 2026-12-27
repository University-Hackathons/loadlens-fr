# Deploy LoadLens to Vercel

## 1. Deploy the API first

Use the FastAPI hostname from the backend host’s service details. On Render, the backend blueprint names the service loadlens-api. Render assigns its service URL when provisioning. Verify the assigned host directly before entering it in Vercel.

```sh
curl --fail-with-body https://YOUR-API-HOST/api/v1/health
curl --fail-with-body https://YOUR-API-HOST/api/v1/ready
```

The endpoints should return {"status":"ok"} and {"status":"ready"}. The backend repository owns migration, database, operator and Firebase delivery credentials. Set APP_ENV=production and configure SUPABASE_ISSUER to the same project as the frontend, at https://YOUR-PROJECT.supabase.co/auth/v1.

## 2. Import the frontend

1. In Vercel, select **Add New → Project**, import the LoadLens frontend Git repository, and choose the **Next.js** framework preset.
2. Choose the repository root if importing loadlens-fr directly. If deploying from a parent repository, set **Root Directory** to loadlens-fr.
3. In **Settings → Build and Deployment**, select Node.js **24.x**. Keep the Next.js output directory default. Use build command **pnpm build**. Enable **ENABLE_EXPERIMENTAL_COREPACK=1** to read the pnpm version pinned in package.json. Keep the frozen lockfile in Git.
4. Attach the intended domain in **Settings → Domains**, or use the exact production hostname assigned by Vercel. Choose one canonical origin. If the assigned URL was unavailable before import, create the project settings first and redeploy after setting the final origin.
5. In **Settings → Environment Variables**, leave automatic exposure of Vercel system variables enabled. Add these values to **Production**, then redeploy.

| Variable                                 | Production value                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------ |
| SITE_URL                                 | Exact canonical frontend origin, such as https://YOUR-APP.vercel.app. Use no subpath.      |
| NEXT_PUBLIC_API_URL                      | Verified FastAPI base including /api/v1, such as https://YOUR-API-HOST/api/v1.             |
| SUPABASE_URL                             | HTTPS Supabase project origin.                                                             |
| SUPABASE_PUBLISHABLE_KEY                 | Project’s publishable key beginning sb_publishable_.                                       |
| NEXT_PUBLIC_FIREBASE_API_KEY             | Firebase web app API key.                                                                  |
| NEXT_PUBLIC_FIREBASE_PROJECT_ID          | Firebase project ID.                                                                       |
| NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID | Firebase web messaging sender ID.                                                          |
| NEXT_PUBLIC_FIREBASE_APP_ID              | Firebase web app ID.                                                                       |
| NEXT_PUBLIC_FIREBASE_VAPID_KEY           | Public key from **Firebase → Project settings → Cloud Messaging → Web Push certificates**. |
| ENABLE_EXPERIMENTAL_COREPACK             | 1.                                                                                         |

Firebase browser push is optional. Supply all five Firebase variables together when enabled. Leave LOADLENS_DEMO unset for normal production. Keep all database credentials, Supabase secret or service-role keys, Firebase Admin credentials and VAPID private keys in backend environments. Configure Preview separately with its own test API and Supabase project. Preview deployments emit noindex headers. Public variables are embedded during build, so changing them requires a redeploy.

See [Vercel build settings](https://vercel.com/docs/builds/configure-a-build), [environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables), [Node runtimes](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), and [package managers](https://vercel.com/docs/package-managers).

## 3. Wire Supabase Auth and FastAPI

1. In **Supabase → Authentication → URL Configuration**, set **Site URL** to the exact Vercel production origin. Add exact redirect URLs **https://YOUR-APP/auth/callback** and **https://YOUR-APP/reset-password**.
2. Keep **Confirm email** enabled. In the **Confirm signup** and **Reset password** templates include the numeric code using the Supabase template variable shown below. Point the signup entry link at the production /verify page and the recovery entry link at /reset-password. For an optional link-based signup, include Supabase’s ConfirmationURL link instead of the /verify entry link. It returns a PKCE code to /auth/callback and requires the browser that initiated signup. The numeric-code signup path remains available in another browser. Password reset uses a recovery code entered in the reset form.

   ```html
   <p>Your LoadLens code is {{ .Token }}</p>
   ```

3. On FastAPI set CORS_ORIGINS to a JSON list of exact allowed browser origins and TEAM_FRONTEND_ORIGIN to the canonical frontend origin. Restart or redeploy FastAPI. Keep the API and Vercel frontend on HTTPS.
4. If using push, use the same Firebase project in the browser and the backend delivery worker. Configure the backend scheduler and delivery worker separately. LoadLens registers one worker, /sw.js, at root scope for the application shell and Firebase. Existing clients check for worker updates when reconnected. Vercel deployments change the worker script and its static-cache revision.

See [Supabase redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls), [email templates](https://supabase.com/docs/guides/auth/auth-email-templates), and [Firebase web messaging setup](https://firebase.google.com/docs/cloud-messaging/web/get-started).

## 4. Verify the actual deployed URLs

- [ ] Confirm FastAPI health and database readiness over HTTPS and verify Vercel serves the canonical domain.
- [ ] Set GitHub **Settings → Environments → production** variables PRODUCTION_FRONTEND_URL and PRODUCTION_API_URL. Set PRODUCTION_SMOKE_PUSH=1 when browser push is configured. Run **Actions → Production smoke → Run workflow**. Review the test artifact.
- [ ] Or run the same checks locally against the deployed endpoints.

  ```sh
  PRODUCTION_SMOKE_URL=https://YOUR-APP \
  PRODUCTION_SMOKE_API_URL=https://YOUR-API-HOST/api/v1 \
  PRODUCTION_SMOKE_PUSH=1 \
  pnpm exec playwright test --reporter=line,html,junit
  ```

- [ ] From a disposable mailbox, register, verify, sign in, and confirm the correct workspace loads real backend data. Request a reset code, set a new password, and confirm the previous password fails. Verify the optional signup callback in the initiating browser if enabled.
- [ ] On a supported Chrome installation, install the PWA, reopen it from its icon, and verify it reaches login or the correct workspace. Check that reconnecting after a deployment updates the root worker. Repeat the offline check only with disposable records.
- [ ] Open the notification inbox, grant browser permission explicitly, register the device, and trigger a test delivery from the configured backend worker. Check browser denial and the in-app inbox independently.

The smoke workflow exercises metadata, headers, anonymous authentication routing, the worker and installability, FastAPI readiness, a browser API request, and allowed and denied CORS preflights. Mail delivery, valid-session authorization, native installation, and real push delivery are checklist steps that require deployed providers.
