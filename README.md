# LoadLens frontend

Next.js App Router with strict TypeScript, Tailwind CSS v4, shadcn/ui and pnpm. The landing page, auth forms and role previews run without a backend.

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

The auth forms display an availability notice on submission. Switching forms preserves a `returnTo` value only for the homepage and configured workspace routes. They do not send credentials or create a session. The role URLs are public previews with no account data. Connect real authentication and backend authorization before displaying protected content.

The shared layout in `src/app/(ui)/` provides sidebar state. `src/lib/navigation.ts` defines the role links for the desktop sidebar and mobile tabs. Test at the 768px breakpoint and use the sidebar button or Ctrl/Cmd+B on desktop to collapse the sidebar. The public header switches to a menu below 1024px.

The template uses Base UI components with shadcn/ui, Lucide icons, Motion, and Tailwind v4 tokens in `src/app/globals.css`. The language selector persists English, Sinhala or Tamil in a cookie. Keep message keys synchronized with `src/i18n/en.ts`. The `@/*` alias resolves to `src/*`.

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
