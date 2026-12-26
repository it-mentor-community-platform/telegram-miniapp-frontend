# Telegram Mini App Frontend

Vue frontend for the IT Mentor Community Platform Telegram Mini App.

## Technology stack

- Vue 3 and TypeScript
- Vite
- PrimeVue 4 with the Aura theme
- PrimeIcons
- Tailwind CSS 4 with `tailwindcss-primeui` (utilities bound to PrimeVue theme tokens)
- nginx
- Docker

PrimeVue is intentionally pinned to the latest MIT-licensed major version. PrimeVue 5 uses a
different license and should only be adopted after its licensing requirements have been reviewed.

## Prerequisites

- Node.js `^20.19.0` or `>=22.12.0`
- npm
- Docker (optional, for the production container)

## Local development

Install dependencies:

```bash
npm install
```

Start the Vite development server (`local-stack` mode, https):

```bash
npm run dev
```

The app authenticates with Telegram init data, so it only gets past the auth screen inside
Telegram. In a regular browser it shows "Откройте приложение в Telegram" (or, in test
environments, the dummy login below). See [Local testing in Telegram](#local-testing-in-telegram).

Project progress (home card and the projects screen) comes from project-service. The rest of home
(repetition stats, achievements) is still mocked in `src/mocks/` until the backend exposes it.

Project pages (`/student/projects/<project>`) list and submit implementations through
project-service. Deploy links are not stored by the backend yet, so the submit form has no deploy
field.

The repetition dashboard (`/student/repetition`, students only) is the section's entry point
from home and the sidebar. It shows selected topics and real new/due question counts. A successful
load with no selected topics opens initial selection at `/student/repetition/topics/select`.
Choices are kept only in the page's memory and discarded on exit/reload; Continue is disabled
until at least one topic is chosen and saves the IDs in one batch before opening the dashboard.
Failed saves preserve the draft. Loading failures do not trigger initial selection.

The regular catalog (`/student/repetition/topics`) persists each add/remove action immediately;
search and specialization filtering run locally. Its breadcrumbs lead back to the dashboard.
Topic names in the dashboard and regular catalog open `/student/repetition/topics/<topicId>`.
The topic page loads questions/answers from the API, expands one answer at a time, initially shows
eight questions and can reveal the rest. Users can add a topic here and remove it in the catalog.
Initial selection has no topic links. Review buttons open `/student/repetition/review` (all selected
topics) or `?topic=<id>` (one topic). Ratings stay above the question and can be submitted without revealing the answer:
«Не помню» = 0, «Отрывочно» = 2, «С пробелами» = 3, «Отлично» = 5. Each confirmed POST is followed
by fetching the next question; 204 ends the session. A failed next-question request retries only GET.
Network/server errors on POST have an uncertain result: the session never resends that assessment,
but offers a queue check. If the same question returns it stays blocked; if the queue advances,
the unresolved attempt is reported separately from confirmed ratings. Exit/reload discards session
totals, not server-saved answers. The dashboard refreshes its counters after reviews.

The catalog shows positive learned percentages from learned_questions / all_questions, even for
topics removed from review. Initial selection and older API responses omit the percentage.
Review buttons show the current question's intervals in days, with a fallback for each missing or
invalid value. The revealed answer links to the question's handbook URL when supplied and valid.
Statistics navigation is not implemented yet. Individual question statuses,
streaks and next-review forecasts are placeholders in `src/mocks/repetition.ts`;
session summaries, question counts and selections use real data. The review page has no sidebar
or breadcrumbs; closing it and Telegram BackButton return to My Topics.

### Repetition API backlog

- Per-question progress and next review dates for topic rows, review badges and the next due date
  on completed topic cards. Category totals cannot identify an individual question's state.
- Reset a topic's schedule while keeping it selected. Removing the topic is a separate operation.
- Activity history, daily counts for the last 365 days, streaks and upcoming review forecasts.

## Markdown answers

Topic answers and review answers share `MarkdownAnswer`. It renders Markdown headings, lists,
quotes, tables, links and code blocks with theme tokens. Raw HTML is displayed as text; unsafe URL
schemes are blocked. Code remains plain monospace text (including Mermaid), without highlighting.
Tables and code blocks scroll horizontally inside the answer.

Hugo `{{< figure src=... title=... >}}` works outside code, with quoted or unquoted attributes.
Java image paths resolve against `https://zhukovsd.github.io/java-backend-interview-prep/`;
relative Python assets resolve against the public repository's `master/assets/` directory.
Relative document links use the corresponding published handbook. Unknown relative paths do not
resolve against the frontend. Images use lazy loading; failed images show their alternative text.
Only `src`, `title`, `alt` and `caption` are supported for figures; unknown shortcodes remain text.

Run rendering and safety checks with `npm run test:markdown`.

## Environments

Each environment is a Vite mode with its own committed `.env.<mode>` file:

| Mode | `VITE_API_BASE_URL` | `VITE_TELEGRAM_BOT_USERNAME` | Developer tools |
|---|---|---|---|
| `local-stack` | `http://localhost:8080` | `it_mentor_community_local_bot` | yes |
| `staging` | `https://staging.platform.zhukovsd.it` | `it_mentor_community_staging_bot` | yes |
| `prod` | `https://platform.zhukovsd.it` | `it_mentor_community_bot` | no |

Override a value locally in `.env.<mode>.local` (git-ignored).

`VITE_API_TESTS_RUNNER_KEY` is the Bearer key of api-tests-runner (project autotests). local-stack has
the key of `local-stack/docker-compose.yml`, staging the staging runner's key; prod has none, and a
build without it shows no autotests. The key is not a secret and sits in the bundle only until a
backend proxy calls the runner instead (see below).

With developer tools on (local-stack, staging), opening the app in a regular browser shows a dummy
login form instead of "Откройте приложение в Telegram": pick the user by Telegram id or by the
Telegram / GitHub username from their profile (the app builds the link), choose roles, and the app signs in via
`POST /api/auth/by-dummy`. The last values prefill the form, so after the 30-minute token expires
signing in again is one click. Prod builds don't contain the form.

`npm run dev` runs in `local-stack` mode over https and proxies `/api` to `VITE_API_BASE_URL`, so the
app calls its own origin. A built `local-stack` image calls `http://localhost:8080` directly, which
needs the gateway to allow the frontend origin via CORS and expose `X-Access-Token`.

## Local testing in Telegram

Test the Mini App from `npm run dev` against the local stack in Telegram Desktop or
[Telegram Web](https://web.telegram.org) on the same machine. The Mini App runs on the device that
runs Telegram, so `https://localhost:5173` reaches the dev server directly. The dev server uses
[vite-plugin-mkcert](https://github.com/liuweiGL/vite-plugin-mkcert): Telegram only opens https
Mini Apps, and its webview rejects untrusted certificates.

1. **Create your own bot.** In `@BotFather`, send `/newbot` (for example `@itmc_local_<name>_bot`)
   and copy the token. Use a bot of your own: a bot has one Mini App URL, and auth-service only
   accepts init data signed for the bot whose token it runs with.
2. **Point its Mini App at the dev server.** In `@BotFather`, open `/mybots` → your bot → Bot Settings
   → Configure Mini App → Enable Mini App, and enter `https://localhost:5173`. If `localhost` is
   rejected, use `https://127.0.0.1:5173`; the certificate covers both.
3. **Give the token to the local stack.** Add `TELEGRAM_BOT_TOKEN=<token>` to `local-stack/.env`
   (git-ignored) and recreate auth-service with `docker compose up -d auth-service`. Never commit
   the token.
4. **Give the bot name to the frontend.** Create `.env.local-stack.local` with
   `VITE_TELEGRAM_BOT_USERNAME=<your bot username>`.
5. **Run.** Start the local stack, then `npm run dev`. The first run installs a local certificate
   authority into the system trust store and asks for your OS password. Restart Telegram afterwards
   so its webview trusts the new authority.
6. **Open** your bot in Telegram and tap "Open". Hot reload works inside the Mini App.
7. **Grant roles.** The first login creates a user without roles. Grant them on auth-service directly
   (the gateway blocks `/internal`), then reopen the Mini App:

   ```bash
   curl -X POST localhost:8081/api/auth/internal/user -H 'Content-Type: application/json' \
     -d '{"telegram_user_id": <your Telegram id>, "roles": ["STUDENT"]}'
   ```

   Your Telegram id is `user.id` in the init data, shown in the "Для разработчиков" panel.

Init data is valid for 30 minutes. After that, reopen the Mini App; "Попробовать снова" won't help.
To debug, enable Settings → Advanced → Experimental → webview inspecting in Telegram Desktop and use
right-click → Inspect, or use the browser devtools in Telegram Web.

## Validation and production build

Run the TypeScript checks:

```bash
npm run typecheck
```

Create a build in `dist/` (`build` is the `prod` mode):

```bash
npm run build
npm run build:staging
npm run build:local-stack
```

Preview the production build locally:

```bash
npm run preview
```

## Docker

The Dockerfile builds the Vite application in a Node.js stage and serves the generated `dist/`
directory from nginx. The `APP_MODE` build argument picks the Vite mode (default `local-stack`).
CI infers it from the pushed branch: `prod` → `prod`, `staging` → `staging`, any other branch →
`local-stack`.

Build the image:

```bash
docker build --build-arg APP_MODE=staging -t telegram-miniapp-frontend:local .
```

Run the container:

```bash
docker run --rm -p 8080:80 telegram-miniapp-frontend:local
```

Open `http://localhost:8080`.

## Telegram Web App integration

The Telegram Web App SDK is loaded from the official Telegram script in `index.html`. At startup,
the application:

1. detects `window.Telegram.WebApp`;
2. reads `initData`;
3. applies Telegram's light or dark color scheme and follows `themeChanged`;
4. hides the BackButton on the home screen;
5. calls `ready()` and requests the expanded viewport.

Content is padded by Telegram's safe-area insets (`--tg-safe-area-inset-*`,
`--tg-content-safe-area-inset-*`). In test environments the home screen's developer panel shows the
init data with a copy-to-clipboard action and does not transmit it.

## Authentication

On startup the app posts the init data to `POST /api/auth/by-telegram` (auth-service via the
gateway). The body is the raw init data string. The response carries the JWT in the
`X-Access-Token` header. The token is kept in memory and sent in the same header on later API calls.
Roles come from the token's `roles` claim. The user's name comes from Telegram's init data, because
the token has none.

Until authentication succeeds, the app shell shows a spinner or an auth error screen instead of the
route. The URL is kept, so the target page opens once a retry succeeds:

- Empty init data (opened outside Telegram): "Откройте приложение в Telegram".
- Init data rejected or backend unreachable: "Не удалось войти", with a retry button.

API code lives in `src/api/`: DTO types, fetch functions, and the `ApiError` subclasses failed calls
reject with.

## Backend API specs

The staging gateway serves the OpenAPI specs behind basic auth:

- auth-service: `https://staging.platform.zhukovsd.it/api/auth/v3/api-docs`
- project-service: `https://staging.platform.zhukovsd.it/api/project/v3/api-docs`
- interval-repetition-service: `https://staging.platform.zhukovsd.it/api/interval-repetition/v3/api-docs`

api-tests-runner (project autotests) is called through the same gateway at
`/api/api-tests-runner/tests`, with its own key (`Authorization: Bearer <VITE_API_TESTS_RUNNER_KEY>`)
instead of the user's token. Its spec is `docs/swagger.json` in the
[api-tests-runner](https://github.com/it-mentor-community-platform/api-tests-runner) repository; a
current runner also serves it at `/api/api-tests-runner/v3/docs` with the same key (the one deployed on
staging in Dec 2026 does not yet, and sends the run counters at the top level instead of in
`progress`; the frontend reads both).

Get the credentials from the team and put them in `.openapi.netrc.local` (git-ignored). Never
commit them:

```
machine staging.platform.zhukovsd.it login <username> password <password>
```

Then fetch a spec:

```bash
curl -sf --netrc-file .openapi.netrc.local https://staging.platform.zhukovsd.it/api/auth/v3/api-docs
```
