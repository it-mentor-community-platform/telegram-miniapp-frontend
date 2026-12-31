# Design — Telegram Mini App mockups

UI mockups for the IT Mentor Community Platform Telegram Mini App. They are the reference for
layout, copy, states and behaviour when implementing screens in this repo.

- **Live canvas:** https://claude.ai/artifact/GVdyfc2VDGd72PA8iAnKbg (Claude Design canvas, private
  to the owner until shared)
- **Specs the mockups are based on:** `meta/business-analytics/functionality/`
  (`interview-questions-interval-repetition.md`, `student-roadmap-completion.md`)

## Files

| File | What it is |
|---|---|
| `canvas.json` | Canvas layout: which screens exist, their position and frame size, titles, section headings |
| `*.dc.html` | One screen, screen state or shared component per file — HTML template + a small logic class |
| `Components.dc.html` | Catalogue of all shared components and their variants |
| `*-Desktop.dc.html`, `*-Tablet.dc.html` | Wide boards: thin wrappers that render a base screen (and scenario) with `layout="desktop"` (1280 px) or `"tablet"` (834 px) |
| `AppShell.dc.html` | Tablet/desktop app shell (sidebar / rail) |

The `.dc.html` files only render inside the Claude Design canvas editor (they depend on its
runtime). Opening them directly in a browser will not show the design. In this repo they are for
history, review and as a readable spec.

### Base screens and states

Each section has **base screens** that hold the full markup. A base screen takes a `scenario`
(or `start`) prop; **state files** are thin wrappers that render the base screen in one specific
state via `<dc-import>`. Change a base screen and every state of it changes too.

| Base screen | State files (scenario) |
|---|---|
| `Projects.dc.html` (nothing submitted) | `Projects-Java3` (Java 3/6), scenario «Java и Python» (two tracks; desktop board `Projects-TwoTracks-Desktop` only), `Projects-Multi` (Java/Python/Go + C#), `Projects-Java6` (roadmap complete), `Projects-Other` (only C# and Rust), `Projects-Loading` (first load, skeletons), `Projects-Error` (load failed, retry) |
| `ProjectType.dc.html` (Hangman, first submission, nothing filled in → «Сдать проект» disabled) | `ProjectType-Empty` (Currency Exchange, first submission), `ProjectType-List` (3 implementations), `ProjectType-AddOther` (new implementation, other language "Rust"), `ProjectType-Duplicate` (repository already registered), `ProjectType-Loading` (first load: form shown, status and list are skeletons), `ProjectType-LoadError` (implementations failed to load: form stays, retry in place of the list), `ProjectType-Submitting` (request in flight), `ProjectType-SubmitError` (server / network error on submit), `ProjectType-InvalidUrl` (GitHub and deploy URLs fail validation), `ProjectType-Submitted` (first implementation just submitted), `ProjectType-SubmittedMore` (another implementation added to a list of 3), `ProjectType-NotFound` (unknown slug) |
| `Implementation.dc.html` (Currency Exchange, deploy + 2 reviews, autotests: last run with failures) | `Impl-Hangman` (no reviews, no deploy section, no autotests), `Impl-NoDeploy` (autotests: no runs, empty deploy field), `Impl-EditGithub`, `Impl-GithubTaken` (new URL already in use), `Impl-EditDeploy`; autotests prop `autotests`: `Impl-AT-Empty`, `Impl-AT-Queued`, `Impl-AT-Running`, `Impl-AT-Passed`, `Impl-AT-Unreachable`, `Impl-AT-RunError`, `Impl-AT-InvalidUrl`, `Impl-AT-StartError`, `Impl-AT-Loading`, `Impl-AT-LoadError` |
| `AtReport.dc.html` (autotest report, filter «Упавшие»; `layout` prop for desktop) | `AtReport-Http` (request/response of a failed check open), `AtReport-All` (filter «Все»), `AtReport-Passed`, `AtReport-Unreachable`, `AtReport-Running`, `AtReport-RunError`, `AtReport-Loading`, `AtReport-LoadError` |
| `Profile.dc.html` (`mode="own"`, student Сергей Иванов: header, contacts, «Поделиться профилем») | `Profile-Empty` (no GitHub), `Profile-EditName`, `Profile-NameInvalid` («Укажите имя»), `Profile-EditGithub`, `Profile-GithubInvalid`, `Profile-GithubTaken`, `Profile-Saving`, `Profile-SaveError`, `Profile-Mentor` («Ментор» tag), `Profile-NoTelegram` (no Telegram username), `Profile-Loading`, `Profile-Error`, `Profile-Today` (what ships with today's API: no «Поделиться профилем»), `Profile-Web` (website: «Скопировать ссылку на профиль» → «Ссылка скопирована»); public mode (`mode="public"`): `PublicProfile` (Анна Смирнова, Python 2/6), `PublicProfile-Today` (name + contacts only), `PublicProfile-Loading`, `PublicProfile-Error`, `PublicProfile-NotFound`, `PublicProfile-NoName` (imported profile without a name) |
| `Topic.dc.html` (Коллекции, topic selected) | `Topic-ResetConfirm` (confirmation for «Сбросить прогресс»), `Topic-Loading`, `Topic-Error` |
| `Review.dc.html` (question) | `Review-Answer` (answer revealed), `Review-Done` (session summary) |
| `AuthError.dc.html` (opened outside Telegram) | `AuthError-Failed` (Telegram login rejected or backend unavailable), `AuthError-Expired` (session expired) |
| `DevLogin.dc.html` (dummy login, empty form) | `DevLogin-Filled` (valid values, «Войти» enabled), `DevLogin-Loading` (request in flight), `DevLogin-NotFound` (404 under the user field), `DevLogin-InvalidUrl` (username in the wrong format), `DevLogin-Error` (500 / network), `DevLogin-Expired` (dummy session ran out) |

Every screen has a `dark` prop (light/dark mode) and a `layout` prop — `'mobile'` (default, the
390 px phone frame), `'tablet'` (834 px) or `'desktop'` (1280 px). State files pass `layout` through,
so every state renders at any width from the same markup; the `-Desktop` / `-Tablet` boards are
wrappers that set it. Desktop boards exist for every base screen plus the states whose layout differs
(see [Adaptive layouts](#adaptive-layouts-tablet-and-desktop)); all other states still render wide
through the prop.
`Main` has no state files; its `projects` prop («Загружено» / «Загрузка» / «Ошибка») switches the «Мои проекты» card between loaded, skeleton and error.

## Screen map

Routes (see [Routes](#routes)) and the PrimeVue components each mockup maps to.

| Mockup | Route | Main PrimeVue components |
|---|---|---|
| `Main` — home, section launcher | `/` | `Avatar`, `Tag`, `Card`, `ProgressBar`; «Мои проекты» card: `Skeleton` while loading, muted text line on error |
| `Repetition` — my topics | `/student/repetition` | `Breadcrumb`, `Card`, `ProgressBar`, `Button` |
| `Categories` — all topics | `/student/repetition/topics` | `Breadcrumb`, `IconField` + `InputText`, `SelectButton`, `ToggleButton` |
| `Topic` — one topic, questions and answers | `/student/repetition/topics/:topicId` | `Breadcrumb`, `Tag`, `Button`, `Accordion` |
| `Review` — review session | `/student/repetition/review` | `ProgressBar`, `Tag`, `Button` |
| `Stats` — statistics | `/student/repetition/stats` | `Breadcrumb`, `MeterGroup`, `Card` |
| `Projects` — my projects | `/student/projects` | `Breadcrumb`, `Card`, `Tag`; `Skeleton` (loading), `Message` `severity="error"` + `Button` «Попробовать снова» (load failed) |
| `ProjectType` — project page | `/student/projects/:projectType` | `Breadcrumb`, `Button`, `SelectButton`, `InputText`, `Message`; `Skeleton` (loading); `Message` `severity="error"` + `Button` «Попробовать снова» (load failed); `Button` `:loading` + `:disabled` (submit); `Message` `severity="error"` above the button (submit failed); `Message` `severity="error"` `variant="simple"` `size="small"` under a field (validation, duplicate) + `invalid` on `InputText`; `Message` `severity="success"` `closable` (submitted) |
| `Implementation` — implementation page | `/student/projects/:projectType/implementations/:implementationId` | `Breadcrumb`, `InputText`, `Button`, `Message`, `Avatar`; autotests block: `InputText`, `Button` (`:disabled` while a run is active), `Tag` (run status), `MeterGroup` (pass / fail / skip), `Skeleton`, `Message` |
| `AtReport` — autotest report | `/student/projects/:projectType/implementations/:implementationId/autotests/:runId` | `Breadcrumb`, `Tag`, `SelectButton` or toggle chips (result filter), `Panel`/custom collapsible groups, `Button` (copy), `MeterGroup` (running), `Skeleton`, `Message` |
| `Profile` (own) — my profile | `/profile` | `Avatar` (`image` = Telegram photo, `label` = initials fallback), `Tag`, `Button` (icon, `aria-label`), `InputText`, `InputGroup` + `InputGroupAddon` («github.com/»), `Message`, `Skeleton`; `EmptyState`, `RoadmapProgress`, `ProfileProjectRow` |
| `Profile` (public) — another member's profile | `/profiles/:profileId` | as above, without edit controls; `Avatar` with initials only |
| `DevLogin` — dummy login (test env, browser) | — (auth screen, replaces any route) | `Card`, `Tag` (`severity="warn"`, «Тестовое окружение»), `SelectButton` (user lookup: Telegram ID / Telegram / GitHub), `InputNumber` (`:min="1"`, `:useGrouping="false"`) or `InputGroup` + `InputGroupAddon` («t.me/», «github.com/») + `InputText` (username), `SelectButton` (`multiple`) for roles, `Button` (`:loading`), `Message` |

| `AppShell` — tablet/desktop navigation | every route except auth screens and the review session | `<aside>` with PrimeVue `Menu` (router-link items, `aria-current`); tablet rail: same model rendered as icon + label items; user block: `Avatar` + `Tag` per role |

On tablet/desktop the routes are the same; wide layouts use CSS grid (`md:` / `lg:` Tailwind
variants) inside the shell's content area — no separate pages or components per breakpoint.

Blocks PrimeVue does not cover are shared components — see [Components](#components).

### Project progress data

`Projects` and `Main`'s «Мои проекты» card read `GET /api/project/projects/my/summary` (students
only; for other roles the card stays as it is). Loaded once per screen visit.

- **Loading** — only on the very first load; later visits show the last data while it refreshes.
  `Projects-Loading`: breadcrumbs and title render normally; a skeleton progress card (two
  RoadmapProgress-shaped bars + the note) and the real «Проекты роадмапа» list — icons and titles
  are known up front, only each row's «Сдан / Не сдан» line is a `Skeleton` (`ProjectRow`
  `status="loading"`), so nothing jumps when data arrives. `Main` (`projects="Загрузка"`): two
  skeleton rows in place of the compact RoadmapProgress bars.
- **Failed** (any error except 401, which shows `AuthError-Expired`) — `Projects-Error`: error
  `Message` with «Не удалось загрузить проекты. Проверьте соединение и попробуйте ещё раз.» and
  «Попробовать снова» in place of the progress card; the project list stays (titles and grey icons,
  no status line — `ProjectRow` `status="unknown"`) so project pages remain reachable. `Main`
  (`projects="Ошибка"`): one muted line «Не удалось загрузить прогресс» with an «Открыть» hint —
  the whole card is the link to `Projects`, where the retry lives.
- project-service also returns `WEATHER_VIEWER` and `OTHER`; they are not part of the six-project
  roadmap and are ignored (not listed, not counted).

### Project page data

`ProjectType` reads the student's implementations of that project type and submits new ones
(`POST`, body: language, GitHub URL, optional deploy URL). The «Ссылка на деплой» field is shown
for deployable project types only, and is sent only when filled in.

- **Loading** — first load only. `ProjectType-Loading`: only the implementations list and the
  status derived from it need the request; everything else is known from the route and renders
  normally — breadcrumbs, title, «Проект N из 6», spec links and the submit form, open. The «Сдан
  на …» status is a `Skeleton`, and a two-row skeleton «Мои реализации» list sits where the list
  goes. When the list arrives and is non-empty, the form collapses to «Добавить реализацию» — unless
  the user has already started filling it in.
- **Load failed** (any error except 401 → `AuthError-Expired`) — `ProjectType-LoadError`: only
  the implementations list depends on the request, so everything else renders: breadcrumbs, title,
  «Проект N из 6» (without the «Сдан на …» status, which comes from the list), spec links and the
  submit form, open. An error `Message` «Не удалось загрузить реализации. Проверьте соединение и
  попробуйте ещё раз.» + «Попробовать снова» takes the place of «Мои реализации» (same block as
  `Projects-Error`). Submitting still works — the backend rejects a duplicate repository (409) as usual.
- **Submit disabled** — «Сдать проект» is disabled until a language is picked (and named, for
  «Другой») and the GitHub URL is not empty; a muted hint under it says what is missing
  («Выберите язык и укажите ссылку на репозиторий»). Format is checked on submit, not while typing.
- **Validation** (client-side, on submit) — `ProjectType-InvalidUrl`: GitHub URL must match
  `https://github.com/<owner>/<repo>` (allow a trailing `/` or `.git`) → «Укажите ссылку вида
  https://github.com/username/repo»; deploy URL, if filled, must start with `http://` or `https://` →
  «Укажите ссылку, начинающуюся с http:// или https://». Inline error under the field (same style as the duplicate
  error), red border, `aria-invalid`. Errors clear when the field is edited.
- **Submitting** — `ProjectType-Submitting`: «Сдать проект» shows a spinner (`Button :loading`),
  all inputs, the language picker and «Отмена» are disabled.
- **Submit failed** — duplicate repository (409) → inline error on the GitHub field
  (`ProjectType-Duplicate`). Any other error (500 / network) → `ProjectType-SubmitError`: error
  `Message` «Не удалось сдать проект. Попробуйте ещё раз.» above the button; entered values stay;
  pressing the button again retries.
- **Submitted** — the form closes; a closable success `Message` appears in its place (inline rather
  than a `Toast`: it stays until dismissed or the page is left, doesn't overlap Telegram's header,
  and sits where the user was looking). Text: «Проект сдан» (first implementation) or «Реализация
  добавлена», plus «Реализация на Go засчитана в прогресс Go Backend.» (for languages outside the
  roadmap: «…В прогресс роадмапов она не попадает.»). The new implementation is inserted at the top
  of «Мои реализации» with a light-green background that fades out after ~2 s; the header status
  updates (`ProjectType-Submitted`: «Ещё не сдан» → «Сдан на Java»; `ProjectType-SubmittedMore`:
  → «Сдан на Java, Python и Go»). Use the response body, no refetch. Invalidate the cached
  `my/summary` so `Projects` / `Main` show the new progress.

### Repetition progress

Every question in a selected topic is in exactly one state (`meta/business-analytics/functionality/interview-questions-interval-repetition.md` → Аналитика):
**выучено** — the computed interval is at least 21 days (`learned_questions`); **изучаю** — reviewed
at least once, interval shorter (`all_questions − new_questions − learned_questions`, no own field);
**новых** — never reviewed (`new_questions`). «К повторению» (`questions_ready_to_repeat`) is not a
state but today's queue, so it is shown as an action count, never as a part of the breakdown.

- `Repetition` tiles: «к повторению» (`warn`) · «новых» (`info`) · «всего» (`plain`, outlined).
- `Repetition` topic cards: the title line holds the name, the specialization chip («Java Backend»)
  and, when the topic has questions due, an orange badge «6 к повторению». The line never wraps:
  chip and badge keep their size and a long topic name is truncated with an ellipsis. Then a
  three-segment bar (выучено / в процессе / новых; zero segments are dropped); under the bar, a legend
  with colour swatches «22 выучено · 16 в процессе · 4 новых» (zeros are shown). «Новых» is blue,
  matching the `info` tile and the new-question dots on `Topic`.
- `Topic` tiles: «к повторению» (`warn`) · «новых» (`info`) · «всего» (`plain`), like `Repetition`.
  The heading row shows the topic name and the full specialization supplied by the API.
- `Stats`: the same three states («Изучаю» instead of «В процессе») and the note «Выучен — следующее
  повторение не раньше чем через 21 день. Изучаю — уже повторялся, но интервал пока короче.»

### Topic progress reset

On `Topic`, when the topic is selected, the secondary action under «Повторить тему» is
«Сбросить прогресс» (it replaces «Убрать с повторения»; removing a topic stays on «Все темы»).
It opens a confirmation (`Topic-ResetConfirm`): a bottom sheet on mobile, a centered dialog on
tablet/desktop, `role="dialog"` with `aria-modal`. Title «Сбросить прогресс по теме?», text: all
42 questions become new, «Выучен»/«К повторению» statuses and the repeat schedule are deleted; the
topic stays selected; the reset cannot be undone. Actions: «Сбросить прогресс» (danger, filled)
and «Отмена» (outlined). After the reset every question shows «Новый» and the tiles read
0 к повторению · 42 новых · 42 всего.

### Repetition loading and errors

The implemented repetition screens follow `Repetition-Loading/Error`, `Categories-Loading/Error`,
`Topic-Loading/Error` and `Review-Loading/Error` (their markup lives in the base screens).
Initial loads use skeletons shaped like the data they replace: statistics tiles, topic cards,
catalog rows and question title/status rows. Breadcrumbs, page headings and known controls remain.
My Topics keeps its mobile bottom action visible but disabled while loading or after a load error.
Load errors replace the dependent content with a shared error message and retry; cached data is
kept in memory. Background refreshes keep loaded content until the request succeeds or fails.
Review keeps its rating labels and reveal button visible while loading, blocks their actions and
shows skeletons for the question and interval hints. Previous question/answer text is hidden during
the next GET. If it fails, only the session header and retry message remain; retry never repeats POST.

### Topic page data

Topic and review answers use the shared `MarkdownAnswer` renderer: Markdown tables, lists, code,
links and Hugo figures are supported. HTML is disabled. Headings start at h3 within the answer.
Images fit the available width; tables/code scroll internally and remain keyboard-focusable.
Java figure assets come from the published handbook; Python relative assets from its public
repository. Unknown/failed image sources have a text fallback. Mermaid stays a code block until
diagram rendering is implemented. See the main README's Markdown answers section for URL rules.

`Topic` reads `GET /api/interval-repetition/categories/{categoryId}` for question/answer text and
new/due/total counts. Selection comes from the shared specializations catalog, not the detail DTO.
The page remains readable if selection loading fails, with a separate retry for subscription state.
Topics can be added here and removed in the regular catalog. Confirming a reset sends
`DELETE /api/interval-repetition/categories/{categoryId}/progress`. A 204 response triggers
a refresh of the topic and catalog. On failure the dialog offers a read-only refresh.

- Invalid/non-positive/unsafe IDs and backend 404 show a topic not-found state without changing the URL.
- Loading uses skeletons; other detail errors have a retry. Route changes discard old detail data
  and ignore late responses.
- PrimeVue Accordion opens one answer at a time. Eight questions are shown initially; the bottom
  button reveals all remaining questions locally, without refetching.
- Topic rows show «Новый» for NEW. For LEARNING and LEARNED, zero days until review takes
  precedence over the learning state. Older responses without status fields show
  «Статус недоступен». Unselected topics show «Ответ доступен».
- The topic handbook link uses the API's `interview_prep_website_url` when it is a valid HTTP(S)
  URL. The repeat action opens the topic-specific review queue
  and is disabled when no questions are available or a subscription change is pending.
- Dashboard and regular-catalog names link to the detail route; initial selection has no links.

### Review session data

`/student/repetition/review` fetches from the selected-categories queue; `?topic=<id>` uses the
single-category queue. Invalid/repeated/empty topic parameters show a not-found state rather than
falling back to all topics. 204 is completion (including an empty queue at entry).

- Self-ratings are fixed at «Не помню» → 0, «Отрывочно» → 2, «С пробелами» → 3, «Отлично» → 5.
  Ratings are always shown above the question, below progress, and do not require revealing the
  answer; controls lock during saving/loading and unresolved submission errors.
- `questions_left` excludes the current question. Progress is derived from confirmed/unconfirmed
  processed questions and the current server queue; the queue can change in another tab.
- Confirmed POST updates local summary and shared counters; failures of the next GET retry GET only.
  POST has no idempotency key: network/5xx failures lock reassessment and offer a read-only queue
  check. The same question stays locked; queue movement is counted as unconfirmed, never as a
  confirmed rating. A rejected 4xx allows an explicit retry or reloading the question.
- Summary counts/ratings come from this session only. Reloading/closing clears local totals;
  already saved schedules remain on the server. Closing and Telegram BackButton lead to My Topics.
- Each rating uses the current question's interval or a neutral fallback. The revealed answer uses
  the question's handbook link. Topic names come from the catalog.
- Streaks and forecasts have neutral placeholders. The DTO lacks per-question new/repeat markers.
- No shell or breadcrumbs; centered 640px column. Statistics remains a future screen.

### Implementation page data

`Implementation` reads one implementation (`GET /api/project/projects/{id}`) and edits its GitHub
and deploy links (`PATCH /api/project/projects/{id}`), see
`meta/system-analytics/services/project-service/index.md`. Every row of «Мои реализации» links here.

PATCH replaces both links: every save sends the GitHub URL and the current deploy URL (`null` when
there is none), otherwise the deploy link would be removed.

> **Reviews** are not built yet: no reviews block, the right column on wide layouts stays empty.

- **Loading** — skeletons for the title and the details / GitHub cards.
- **Load failed** (any error except 401 and 404) — error `Message` «Не удалось загрузить реализацию.
  Проверьте соединение и попробуйте ещё раз.» + «Попробовать снова».
- **Not found** — 404, a non-numeric id, or a type outside the roadmap: the `ProjectType-NotFound`
  layout with «Реализация не найдена» and «К моим проектам».
- **Wrong `:projectType`** in the URL — replaced with the implementation's actual type (query kept).
- **Header status** — «Засчитана в прогресс Java Backend» for Java / Python / Go; for other
  languages a muted «Не засчитывается в прогресс роадмапов» (not in the mockups).
- **GitHub edit** (`Impl-EditGithub`) — prefilled with the current link; format checked on save
  (same rule and text as the submit form); an unchanged link closes without a request. 409 →
  `Impl-GithubTaken` text under the field; other errors → «Не удалось сохранить ссылку. Попробуйте
  ещё раз.»; entered value stays.
- **Deploy** (deployable types only; `Impl-NoDeploy`, `Impl-EditDeploy`) — must start with
  `http://` or `https://` (same text as the submit form); saving an emptied field removes the link, as does «Удалить ссылку на деплой».
- The `impl_<id>` deep link is not wired yet: the app has no `startapp` handling.

### Project autotests

Source: `meta/business-analytics/functionality/project-autotests.md` (runner:
`api-tests-runner`). Mobile and desktop boards; desktop layouts are in «Adaptive layouts» below.

**Block «Автотесты» on `Implementation`** — shown only to the implementation's author and only for
project types that have a test suite (today: «Обмен валют»; the list comes from the backend, the UI
does not change when suites are added). It sits after «Деплой», before «Ревью». Parts, top to bottom:

- **Launch card** — one line on what is checked («Около 500 проверок REST API по ТЗ …», the count
  comes from the suite) and that the deploy must be reachable from the internet; a warning notice
  that the tests create and change data; field «Ссылка на деплой» prefilled from the implementation
  (empty if none) with the hint that the link is used for this run only and is not saved; primary
  button «Запустить автотесты». Format check on click (absolute `http://`/`https://`):
  `Impl-AT-InvalidUrl`, no run is created. Empty field → button disabled. While a run is queued or
  running the field and button are disabled and the button reads «Прогон уже идёт». Start request
  failed → error notice under the button (`Impl-AT-StartError`), the field keeps its value.
- **Last run card** — status tag (Завершён / В очереди / Выполняется / Ошибка прогона), a large
  result title, a pass / fail / skip bar with counters, start time · duration, the deploy URL of
  that run, and «Открыть отчёт».
  - Failed checks: «Упало 4 проверки из 496» in error colour (default board).
  - All passed: «Все 496 проверок пройдены» (`Impl-AT-Passed`).
  - Deploy unreachable — the first check failed and the rest were skipped: title «Деплой недоступен»
    and a hint to check that the app is running and reachable from the internet; localhost / LAN
    addresses do not work (`Impl-AT-Unreachable`).
  - Queued: striped bar, «Ждёт запуска» (`Impl-AT-Queued`). Running: «212 из 496 проверок»,
    live bar and counters, link «Смотреть ход прогона» (`Impl-AT-Running`). Both say the run takes
    seconds and the page can be left. Progress updates without a reload (polling, every second).
    In the app both are animated (the mockups are static): the part of the bar still to go has
    sliding stripes, filled segments grow smoothly, the status tag's dot pulses, the meta line
    counts «идёт N с», and the disabled button shows a spinner; reduced motion turns the
    animation off.
  - Run error (platform failure): «Прогон не выполнен», no report link, suggests running again
    (`Impl-AT-RunError`).
- **History «Ранее · N»** — earlier runs, newest first: date/time, deploy URL, a result tag
  («12 упало», «Деплой недоступен», «Ошибка прогона», «Пройдено»); a row opens that run's report.
  Three rows + «Показать все · N». Runs with different deploy URLs share one history.
- No runs yet: dashed empty card «Прогонов ещё не было» (`Impl-AT-Empty`). Loading: skeleton in
  place of the last-run card (`Impl-AT-Loading`, button disabled). History failed to load:
  «Не удалось загрузить прогоны» + «Повторить» (`Impl-AT-LoadError`).

**Report `AtReport`** — its own route. Header card: project · language, status tag, deploy URL,
start time, duration. Then a summary line «496 проверок · 98% успешно» with a pass / fail / skip
bar, and a result filter (wrapping chips with a colour square matching the bar and a count:
Упавшие · Пропущенные · Успешные · Все; selected chip — soft green fill, green border and text,
bold count; chips with 0 are hidden; default «Упавшие» if any failed,
otherwise «Все»).

**Grouping is specified in `meta/system-analytics/functionality/project-autotests.md` →
«Группировка проверок в отчёте»** — the source of truth for the frontend; the mockups follow it:

- The report is a flat list; group / scenario / check are derived from `name` by segment position:
  group = first segment, scenario = `name` without the last segment, check = full `name`.
  One-segment names (`deploy_is_reachable`) form the root group «Деплой» with no scenario level —
  the check is shown directly with its whole `description`.
- Group titles come from a per-project-type dictionary on the frontend (`CURRENCY_EXCHANGE`:
  `currencies` → `/currencies`, `currency` → `/currency/{code}`, `exchange_rates` →
  `/exchangeRates`, `exchange_rate` → `/exchangeRate/{pair}`, `exchange` → `/exchange`); the
  dictionary also gives the group order. Unknown segment → the segment itself as the title.
- Scenario title = the most frequent `description` part before `=>` among its checks (tie → the
  longest), split at the first ` : ` into request (monospace) and condition. Check text = the part
  after `=>`.
- Sorting (the report order is not usable): «Деплой» first, then dictionary order, then the rest
  alphabetically. Scenarios: with failed → with skipped → others; then method (get, post, put,
  patch, delete); then `success` outcome first; then key. Checks: failed, skipped, passed; within a
  status — report order.
- Group / scenario counters ignore the filter; group header shows «N проверок · M сценариев» and
  fail / skip badges. A scenario is visible if a check survives the filter; «Скрыто фильтром: N
  проверок» = scenario total − visible. Scenarios with failed checks are expanded by default.
- «Деплой недоступен» = `deploy_is_reachable` is `FAILED` (all others `SKIPPED`): warning banner,
  only «Деплой» under «Упавшие» (`AtReport-Unreachable`).

A check row: result icon, check text, duration (`elapsed`, ms), reason (`output`) for failed and
skipped ones. «Запрос и ответ» expands `request` / `response` in monospace blocks with copy buttons (lines wrap,
no horizontal scroll; each block is capped at 216 px / 12 lines and scrolls vertically)
(`AtReport-Http`); hidden when both are empty (skipped checks). In «Все» each group lists the
scenarios it has in the mockup and «Ещё N сценариев» for the rest (`AtReport-All`). Running →
progress instead of the report (`AtReport-Running`); run error → message and «Запустить новый
прогон» with the same deploy URL (`AtReport-RunError`); all passed → success banner, groups
collapsed (`AtReport-Passed`).

Mockup data follows the example report's shape (496 checks: 488 / 4 / 4; per-group totals from the
system-analytics table: failures in `/exchangeRate/{pair}` (2) and `/exchange` (2 + 4 skipped)).
`AtReport` builds its groups from a flat `report` array with the same algorithm, so the board code
doubles as a reference. Failed checks, reasons and descriptions are invented.

### Developer panel (home, test environments only)

The bottom of `Main` has a collapsible **"Для разработчиков"** panel carried over from the starter
`App.vue`: Telegram/browser status tag, read-only init data, and a copy-to-clipboard button with
"Скопировано" feedback (button disabled when there is no init data). Render it only in test environments (e.g. behind a
`VITE_SHOW_DEV_TOOLS` flag) — never in production. `Main`'s `devPanel` prop shows it hidden /
collapsed / expanded; `inTelegram` switches the status. PrimeVue: `Panel` (toggleable) or a
`Button` + `Textarea` (readonly), `Tag`, `Button`.

Phone layout only: the panel is not rendered on tablet/desktop (`md` and up). In a regular
browser there is no Telegram init data to show; developers who need it use the phone-width view.

## Authentication screens

Shown by the app shell **instead of any route** when the user can't be authenticated; the URL is
left unchanged so the target page opens once the problem is fixed. Not a route of its own.

| Case | When | Screen |
|---|---|---|
| Opened outside Telegram | `window.Telegram.WebApp.initData` is empty (regular browser, link opened outside the Mini App) | `AuthError` — explains the app only works inside Telegram; primary "Открыть в Telegram", secondary "Нет Telegram? Установить" |
| Login failed | Backend rejects the init data (invalid / expired) or the auth request fails | `AuthError-Failed` — "Попробовать снова" retries the auth request; secondary link to the community chat |
| Session expired | Any API call returns 401 after a successful login (token older than 30 min) | `AuthError-Expired` — asks to close and reopen the app; primary «Закрыть приложение», secondary link to the community chat |
| Dummy login (test env, browser) | init data is empty **and** the environment is local stack or staging | `DevLogin` — replaces `AuthError`. Form: the user (by Telegram ID, Telegram link or GitHub link) and roles → `POST /api/auth/by-dummy` with `roles` and exactly one of `telegram_user_id`, `telegram_url`, `github_profile_url` (see `meta/system-analytics/services/auth-service/index.md`). States: `DevLogin-Filled`, `-Loading`, `-NotFound` (404 → «Пользователь с Telegram ID 123 не найден» / «Профиль со ссылкой t.me/… не найден» under the field), `-InvalidUrl` (username fails the client check or profile-service's 400 → «Только username — латинские буквы, цифры и дефис» under the field), `-Error` (500 / network → server text or «Сервер недоступен. Попробуйте ещё раз.» above the button), `-Expired` (a dummy session hit 401 → back to this form with «Сессия истекла — войдите снова»). |

- "Открыть в Telegram" links to the bot's main Mini App (`https://t.me/<bot>?startapp`). The bot is
  per environment (`VITE_TELEGRAM_BOT_USERNAME`). Planned: a `startapp` code for the current path
  (see [Telegram deep links](#telegram-deep-links)), so the user lands on the same page.
- **Production** always shows `AuthError` outside Telegram; `DevLogin` must not exist in prod
  builds. **Inside Telegram** nothing changes in any environment: init data is present, so the
  normal Telegram login runs and `DevLogin` never appears.
- `DevLogin` details: «Пользователь» is a single-choice `SelectButton` (Telegram ID / Telegram /
  GitHub, default Telegram) above one input that matches the choice; each choice keeps its own value.
  Telegram and GitHub take only the username after a fixed addon («t.me/», «github.com/»,
  `InputGroup` + `InputGroupAddon`); the app sends `https://t.me/<username>` /
  `https://github.com/<username>`. A pasted full link or `@username` is cut down to the username as
  it's entered. A username with other characters (e.g. a pasted repository path) is flagged under the
  field without a request: «Только username — латинские буквы, цифры и …». Roles are a multi-select (at least one); the session gets
  exactly these roles, regardless of the user's real roles. «Войти» stays disabled until the field
  and at least one role are set. The last successful values prefill the form. Secondary «Открыть в Telegram» is the normal way in. On tablet/desktop
  the screen is a centred 440 px card (see [Adaptive layouts](#adaptive-layouts-tablet-and-desktop)).
- The old `AuthError` `devHint` prop (dashed developer hint) is superseded by `DevLogin` — don't
  implement it.
- PrimeVue: `Button`, `Message` is not needed — this is a full-screen state.

### Profile data

`Profile` has two modes from one view: `own` (`/profile`) and `public` (`/profiles/:profileId`).
Layout, top to bottom: header card (avatar, name, role tags) and «Контакты» card (Telegram,
GitHub). Your own profile then has only «Поделиться профилем» — roadmap progress and projects live
in «Мои проекты». Someone else's profile instead continues with «Прогресс по роадмапам» (one
`RoadmapProgress` per track with ≥ 1 project). The «Проекты» list (submitted roadmap projects as
`ProfileProjectRow`) is **hidden for now** on every profile; `Profile.dc.html` keeps its markup
behind `showProjects`.
**Achievements are out of scope** — not shown anywhere on these screens. **Reviews** are also left out
for now, although `user-profiles.md` lists them as part of a profile (see Open questions).

- **Header** — own: Telegram photo, initials if there is none; public: always initials. Role tags
  as on the home header («Студент» green, «Ментор» blue, «Админ» purple); another member's roles
  are shown only when the API returns them (`PublicProfile-Today` has none).
- **Missing name** — `first_name` / `last_name` can be absent (profiles imported from the spreadsheet
  whose owner never opened the app). The title falls back to `@telegram_username`, then the GitHub
  username, then «Участник сообщества»; the initials use its first letter (`PublicProfile-NoName`).
- **Inline editing (own only)** — pencil buttons like the `Implementation` GitHub card. Only one field
  is open at a time; opening one closes the other. «Отмена» restores the saved value.
  - Name: «Имя» (required, «Укажите имя») and «Фамилия» (optional, placeholder «Необязательно»).
    Both are trimmed and limited to 64 characters.
  - GitHub: «github.com/» addon + username (as in `DevLogin`). A pasted full link or «@username» is
    cut down to the username; anything but letters, digits and hyphens → «Только username — латинские
    буквы, цифры и дефис» (`Profile-GithubInvalid`). Already linked to another profile (409) →
    «Этот GitHub уже привязан к другому профилю» (`Profile-GithubTaken`). Empty → «Не указан» and
    «+ Добавить GitHub», which opens the same editor; own profile adds the hint «Подставится из
    первого сданного проекта» (profile-service fills it on the first submission if it is empty).
    A server 400 on save shows the same format error under the field.
  - Saving with an unchanged value closes the editor without a request. While saving: spinner on
    «Сохранить», input and «Отмена» disabled (`Profile-Saving`). Other errors → «Не удалось
    сохранить. Попробуйте ещё раз.» above the buttons, entered value stays (`Profile-SaveError`).
- **Telegram** — read-only; own profile shows «Обновляется из Telegram» under it. A Telegram username
  is optional, so `telegram_url` can be absent: «Не указан», and on your own profile «Появится, когда
  вы зададите username в настройках Telegram» (`Profile-NoTelegram`).
- **Projects (hidden for now; public only when it returns)** — no link on the title; every language chip links to that
  implementation's GitHub repository. Empty → `EmptyState` «Проектов пока нет» / «Пользователь ещё
  не сдал ни одного проекта.»
- **Non-students** (mentor / admin without projects) — progress and projects sections are hidden.
- **Links to a profile** — keyed by the profile id (`Profiles.id`), in two formats: website
  `/profiles/<profileId>` and Mini App `startapp=profile_<profileId>` (see [Routes](#routes)). Your
  own id is `profile_id` from `GET /api/profile/profile`.
- **Поделиться профилем** — depends on the UI. Mini App: opens Telegram's share sheet with the
  `profile_<profileId>` deep link; no extra state. Website (`Profile-Web`): «Скопировать ссылку на
  профиль» copies the website link and shows «Ссылка скопирована · /profiles/<profileId>» under the
  button for a few seconds.
- **Access** — profiles are only for signed-in users, in the Mini App and on the website alike;
  there is no guest view.
- **Loading** — skeletons for the avatar, name and tags and both contact rows; the public profile
  adds a two-track progress card; breadcrumbs render. **Load failed** — error `Message` «Не удалось загрузить
  профиль. Проверьте соединение и попробуйте ещё раз.» + «Попробовать снова» in place of the content.
  Own profile 404 (not created yet — profile-service creates it asynchronously after the first login)
  uses the same load-failed state. **Not found** (public: 404, or a non-numeric id — checked before
  any request) — the `ProjectType-NotFound` layout: «Профиль не найден», «Проверьте ссылку —
  возможно, в ней ошибка.», «На главную» (profiles are never deleted, so the copy doesn't suggest
  that).
- **Data sources** — own: `GET /api/profile/profile` (name, links, `profile_id`), roles from the
  session, Telegram photo from init data. Public: `GET /api/profile/profile/{id}`, then roadmap
  progress from `GET /api/project/projects/by-user/{telegram_user_id}/summary`. The API has no roles
  for other members, so the public profile shows no role tags (as `PublicProfile-Today`) and the
  progress card stands in for "is a student": it shows when there is ≥ 1 tracked track. Your own
  `telegram_user_id` on `/profiles/:profileId` redirects to `/profile`. `Profile-Today` and
  `PublicProfile-Today` are the earlier, smaller API and are no longer needed.
- Entry points: the «Профиль» row on `Main` («Имя и контакты», no badge) and the
  avatar + name block in the home header.

## Routes

### Structure

- `/` — home, shared by all roles.
- `/student/...` — student functionality (everything designed so far). Mentor and admin
  functionality will get their own prefixes (`/mentor/...`, `/admin/...`) — reserve them.
- Nesting mirrors the breadcrumbs: each route's parent is its breadcrumb parent, so breadcrumbs are
  generated from the matched route records (`meta.breadcrumb`), never hand-written per page. Role
  prefixes are not breadcrumb levels — the trail always starts with the home icon.

| Route | Name | Screen | Breadcrumb trail |
|---|---|---|---|
| `/` | `home` | Главная | — |
| `/student/repetition` | `student-repetition` | Повторение | 🏠 |
| `/student/repetition/topics` | `student-repetition-topics` | Все темы | 🏠 › Повторение |
| `/student/repetition/topics/select` | `student-repetition-select` | Initial topic selection (`Categories`, onboarding) | 🏠 |
| `/student/repetition/topics/:topicId` | `student-repetition-topic` | Тема | 🏠 › Повторение › Все темы |
| `/student/repetition/review` | `student-repetition-review` | Review session (`?topic=:topicId` = one topic; none = all) | none (close button only) |
| `/student/repetition/stats` | `student-repetition-stats` | Статистика | 🏠 › Повторение |
| `/student/projects` | `student-projects` | Мои проекты | 🏠 |
| `/student/projects/:projectType` | `student-project` | Project page | 🏠 › Мои проекты |
| `/student/projects/:projectType/implementations/:implementationId` | `student-implementation` | Implementation page | 🏠 › Мои проекты › {project name} |
| `/student/projects/:projectType/implementations/:implementationId/autotests/:runId` | `student-autotest-report` | Autotest report (`AtReport`) | 🏠 › Мои проекты › {project name} › {language} |
| `/profile` | `profile` | My profile (`Profile`, own) | 🏠 |
| `/profiles/:profileId` | `public-profile` | Another member's profile (`Profile`, public); your own id redirects to `/profile` | 🏠 |

Use route **names** in code (`{ name: 'student-project', params: { projectType } }`), not
hard-coded paths, so prefixes can change without touching screens. A `/student` route record
without its own page (redirect to `/`) groups the children and is the natural place for a role
guard.

### Parameters

- `:projectType` — fixed readable slugs (the six project types are a fixed list):
  `hangman`, `simulation`, `currency-exchange`, `tennis-scoreboard`, `cloud-storage`,
  `task-scheduler`. Unknown slug → not-found screen (`ProjectType-NotFound`): resolved
  client-side from the fixed list, before any request; breadcrumbs (Главная › Мои проекты), a
  «Проект не найден» message and a «К моим проектам» button. The URL stays as typed (no redirect),
  so Telegram's back button still works. Reuse the same layout for an unknown `:implementationId`
  (backend 404).
- `:topicId`, `:implementationId`, `:runId` — backend IDs.
- `:profileId` — profile id (`Profiles.id`), not the Telegram user id. Non-numeric → not-found state
  without a request.
- An implementation whose `:projectType` does not match its actual type → redirect to the canonical URL.

### Telegram deep links

Bot messages open screens via `https://t.me/<bot>?startapp=<param>` (the bot's main Mini App, as
`telegramAppUrl` in `src/telegram.ts`). Telegram allows only `A–Z a–z 0–9 _ -` and ≤ 512 characters
in `startapp`, so it is a short code mapped to a route on startup (read from the launch params, then
`router.replace`):

| `startapp` | Opens |
|---|---|
| *(empty)* | `/` |
| `review` | `/student/repetition/review` (all topics) |
| `review_<topicId>` | `/student/repetition/review?topic=<topicId>` |
| `topic_<topicId>` | `/student/repetition/topics/<topicId>` |
| `projects` | `/student/projects` |
| `project_<projectType>` | `/student/projects/<projectType>` |
| `impl_<implementationId>` | the implementation page (type resolved from the API) |
| `profile` | `/profile` |
| `profile_<profileId>` | `/profiles/<profileId>` (e.g. `profile_42`) |
| anything unknown | `/` |

### Website links

The same app also runs as a regular website with its own login. Every route above is also its website
URL, relative to the app's origin (e.g. `/profiles/42`) — no domain in code. Deep links
are only for opening the Mini App from Telegram. Every route needs a signed-in user.

### Router mode

Use HTML5 history mode (`createWebHistory`), not hash mode: Telegram passes its launch data in the
URL fragment (`#tgWebAppData=…`), which conflicts with hash routing. Read the launch params (init
data, `startapp`) before the router starts. nginx must fall back to `index.html` for all app paths.

## Components

Shared blocks that PrimeVue does not provide. In the design each is its own file, imported by the
screens with `<dc-import>`; `Components.dc.html` is a catalogue showing every variant. In the app
each becomes **one Vue component** in `src/components/`, built from PrimeVue components where
possible and styled with theme tokens and Tailwind utilities (see `CLAUDE.md` → Styling), so it
follows Aura and dark mode. Props below are the design's props — keep the same names in Vue.

| Component | Props | Behaviour / notes | Used on |
|---|---|---|---|
| `RoadmapProgress` | `label: string`, `steps: boolean[6]`, `compact?: boolean` | One segment per project type, filled when that type has ≥1 implementation in the track's language. Shows "N из 6 проектов" (`compact`: "N из 6"). Parent hides tracks with 0/6. Screen readers: "Java Backend: сдано 3 из 6 проектов". | Main, Projects |
| `StatTiles` | `items: { value, label, tone: 'warn' \| 'info' \| 'success' \| 'neutral' \| 'plain' }[]` (3 items) | Three equal tiles. `warn` = due for review, `info` = new, `success` = learned, `neutral` = plain count (currently unused by the repetition screens), `plain` = outlined total. | Main, Repetition, Topic |
| `NavListRow` | `icon`, `title`, `subtitle`, `badge?`, `badgeTone?: 'success' \| 'neutral'`, `href`, `divider?`, `hover?` (design-only preview) | Whole row is a link (router-link), ≥64 px tall. `divider` draws the top border between rows. Badge renders a PrimeVue `Tag`. | Main |
| `ProjectRow` | `icon: 'hangman' \| 'simulation' \| 'exchange' \| 'tennis' \| 'cloud' \| 'planner'`, `title: string`, `langs: { name, counted }[]`, `href`, `divider?`, `status?: 'loaded' \| 'loading' \| 'unknown'`, `variant?: 'row' \| 'card'`, `hover?` (design-only preview) | One roadmap project in the "Мои проекты" list. Whole row is a link to the project page. Each project type has its own icon (gallows, sprout, swap arrows, tennis ball, cloud, calendar-check); the icon tile is filled when the project has ≥1 implementation in any language. Shows "Сдан" + a `LanguageTag` per language, or "Не сдан". In the app: `ProjectIcon`, the mockup SVGs (PrimeIcons has no equivalents). `status="loading"`: status line is a `Skeleton`; `"unknown"` (load failed): no status line, grey icon. `variant="card"` (tablet/desktop): vertical card for the projects grid — icon, title, status; chevron top-right; the whole card is the link. | Projects |
| `ProfileProjectRow` | `icon` (as `ProjectRow`), `title: string`, `impls: { lang: string, counted: boolean, repo: string }[]`, `href?`, `divider?` | A submitted roadmap project on a profile: filled 40 px icon tile (as a submitted `ProjectRow`), title, then a wrapping row of chips — each chip is a `LanguageTag` + external-link icon and links to that implementation's GitHub repo (`aria-label` «Репозиторий на Java»). With `href` the title area links to the project page and shows a chevron (not used on a screen yet); without it only the chips are links. | — (the profile «Проекты» list is hidden for now) |
| `LanguageTag` | `label: string`, `counted: boolean` | Solid when the language counts toward roadmap progress (Java, Python, Go); dashed outline + aria "не учитывается в прогрессе" otherwise. | Projects |
| `EmptyState` | `title`, `text`, `icon: 'info' \| 'chat' \| 'none'` | Card used for "nothing here yet" and explanatory notices. | Projects, Implementation |
| `Breadcrumbs` | `items: { label, href }[]`, `homeHref?` | Home icon + items; current page is not repeated (the page title follows). Last item truncates with ellipsis. In the app: wrap PrimeVue `Breadcrumb` and build items from route meta. | Every screen below home except the review session |
| `ActivityHeatmap` | `days: { date, count }[]` | 53 weeks × 7 days, 5 levels (0, 1–9, 10–19, 20–29, 30+). Opens scrolled to the latest weeks; day tooltip shows the count. | Stats |

| `AppShell` | `layout: 'desktop' \| 'tablet'`, `active: 'home' \| 'repetition' \| 'projects'`, `role`, `height` | Tablet/desktop only. Desktop: 248 px sidebar — logo, nav (Главная, Вопросы к собеседованиям, Мои проекты), user block (avatar, name, role tags) at the bottom. Tablet: 88 px rail, icon + short label («Главная», «Вопросы», «Проекты»), avatar only. Active item: `aria-current="page"`, emerald soft background. Not rendered on mobile. | Every wide screen except auth and review |

Width-specific behaviour lives in the screens, not the components: components fill whatever width
their slot gives them (`RoadmapProgress`, `StatTiles`, `NavListRow`, `EmptyState`, `ActivityHeatmap`).
Only `ProjectRow` has a wide variant. `Components-Desktop` shows the wide variants and hover states.

Suggested dev aid: a dev-only `/dev/components` route that renders each component's variants (same
as `Components.dc.html`) — a quick visual check in PRs without adding Storybook.

## Component decisions

Choices made up front so every screen (and every contributor) builds them the same way.

| Pattern | Decision |
|---|---|
| Language / specialization choice (Java · Python · Go · Другой, Все · Java · …) | PrimeVue `SelectButton` |
| Topic add/remove toggle on "Все темы" | PrimeVue `ToggleButton` (on: "На повторении", off: "Добавить") |
| Questions with expandable answers | PrimeVue `Accordion`, one panel open at a time |
| Inline edit of GitHub / deploy links | Custom view ⇄ edit toggle with `InputText` + `Button`s — **not** `Inplace` (it can't show "current link + draft + error" together) |
| Inline field errors | Field invalid state + small error text under the field (PrimeVue `Message` with `variant="simple"`, `severity="error"`) |
| Notices inside forms (e.g. "won't count toward progress") | Muted helper text with an info icon, not a `Message` box |
| Stacked learned / in progress / new bar (`Stats`, `Repetition` topic cards) | PrimeVue `MeterGroup` |
| Single progress bars (review session) | PrimeVue `ProgressBar` (`:showValue="false"`, thin) |
| Primary actions "Повторить всё", "Сдать проект" | **Open — recommended:** in-page PrimeVue `Button` for now; revisit Telegram `MainButton` once the app shell exists |
| Back navigation | Telegram `BackButton` + `Breadcrumbs` |
| Multi-choice from a short fixed list (dummy-login roles) | PrimeVue `SelectButton` with `multiple` — same look as single-choice `SelectButton`, checkmark on selected items |
| Autotest result filter | Toggle chips with counts (one selected); hide chips with 0 |
| Autotest groups / scenarios | Custom collapsible rows (`button` + `aria-expanded`); PrimeVue `Accordion` does not fit nested, independently open groups |
| Icons | PrimeIcons only, except project-type icons (`ProjectIcon`) |

## Design conventions

- **Platform:** Telegram Mini App (phone, Telegram Desktop) and possibly a regular website. Telegram's
  own header is not drawn. Light/dark follows Telegram's color scheme (in a browser:
  `prefers-color-scheme`).
- **Breakpoints** (Tailwind names): mobile `< 768 px` — 390 px frames, no shell, Telegram provides
  the header; tablet `md` (768 px) — 834 px frames; desktop `lg` (1024 px+) — 1280 px frames.
  Wide frames are 800 px tall minimum (laptop viewport), tablet 1112 px (iPad portrait), taller only
  where the content needs it.
- **Content width:** content is capped at **1024 px** (`max-w-5xl`) and centred in the area right of
  the shell; padding 32/40 px on desktop, 24 px on tablet. Focused screens are narrower: the review
  session 640 px, auth cards 440 px.
- **Shell:** tablet/desktop only — a left **sidebar** (248 px, `lg`) that collapses to an 88 px
  **rail** with icon + label (`md`). A sidebar rather than a top bar because the nav will grow
  (Профиль, Ревью, mentor and admin sections), laptops are short but wide, and the user/roles block
  has a natural place at its bottom. The rail keeps labels visible — no hover-only tooltips. Auth
  screens and the review session have no shell.
- **Look:** PrimeVue 4 Aura — Inter, emerald primary, slate surfaces (zinc in dark mode), 12 px card
  radius. Primary buttons use a darker emerald than Aura's default (`#047857` in light mode) so white
  text meets WCAG AA contrast; in dark mode `#34d399` with dark text.
- **Brand:** «IT Ментор | Платформа сообщества» — the app/page title. The shell header shows it on two
  lines (name + «Платформа сообщества») next to the round logo (the community's avatar, embedded in
  `AppShell.dc.html` as a 96 px JPEG; in the app ship it as a static asset). The tablet rail shows the logo only.
- **Copy:** Russian. Example data is illustrative, not real.
- **Navigation:** breadcrumbs on every screen below home (the home icon links to `/`); the review
  session has none — only a close (X) button. Telegram's BackButton is expected alongside; in a
  browser there is none, so on desktop breadcrumbs (plus the shell) are the only back navigation.
- **Hover (desktop):** rows get a subtly tinted background (`#f8fafc` light / `#1f1f23` dark), cards a darker border
  and a soft shadow, primary buttons a darker emerald. Defined inside `@media (hover: hover)` so
  touch screens never show a stuck hover; nothing is revealed only on hover.
- **Icons:** the mockups use hand-drawn stroke icons; the app should use the closest PrimeIcons.
  Exception: project-type icons, which have no PrimeIcons equivalent, are ported as SVGs (`ProjectIcon`).
- **Implementation:** build with PrimeVue components and theme tokens — do not port the mockups'
  inline styles.

## Adaptive layouts (tablet and desktop)

Desktop is a second layout of the same screens, not a fork: one Vue view per route, the shell around
it from `md` up, and grid classes on the view's sections. Desktop boards on the canvas sit in the
«Desktop · …» sections below the phone rows.

| Screen | Tablet / desktop layout |
|---|---|
| `Main` | Desktop: the two section cards side by side; «Разделы» as a 2-column grid of tiles (each `NavListRow` in its own card). Tablet: section cards stacked, tiles in 2 columns. No developer panel on wide layouts. |
| `Repetition` | «Повторить всё» moves from the sticky bottom bar into the header next to «Все темы»; topic cards in 2 columns. |
| `Categories` | Search and the language filter on one row; each group's topics in 2 columns inside the card. |
| `Topic` | Desktop: questions in the main column (≈540 px, readable line length) + a 392 px aside with StatTiles and the repeat/reset actions. Tablet: single column. |
| `Stats` | Progress card beside the 2×2 streak tiles; the full-year heatmap fits without scrolling; «По темам» full width. |
| `Review` | No shell; a centred 640 px column; the rating block becomes a card. |
| `Projects` | Roadmap tracks side by side (`repeat(auto-fit, minmax(220px, 1fr))`). With one or two tracks (most students) desktop shows a single compact row — the track(s) at a fixed width (380 px for one, 580 px for two) and the note beside them after a vertical divider — instead of stretching bars across the card; three tracks keep the row with the note below; tablet keeps the stacked phone arrangement; projects as a grid of `ProjectRow variant="card"` — 3 columns desktop, 2 tablet. |
| `ProjectType` | Header full width; left column: specs, success message, «Добавить реализацию» / form; right column: «Мои реализации» (or its skeleton / error / an empty placeholder «Здесь появятся ваши реализации» — wide layouts only). Not-found: centred, full width. |
| `Implementation` | Left: details, GitHub, deploy; right: reviews. «Автотесты» is a full-width row below: launch card and last run side by side (loading / error / empty take the last-run slot), history full width under them. Tablet: as mobile, single column inside the shell. |
| `AtReport` | Desktop: header full width; a 320 px left column (run card, summary bar, banner, filter as a vertical list «Показать» with counts) and the groups on the right; «Запрос и ответ» blocks stacked, as on mobile. Loading: skeletons in both columns. Running / run error: the message takes the right column. |
| `AuthError`, `DevLogin` | No shell; the phone content in a centred 440 px card on the app background. |
| `Profile` | Not designed yet: shell + the phone column centred at up to 640 px (the `layout` prop already renders it this way); no tablet/desktop boards. |

**Desktop state boards:** `Projects-Java3` (one track), `Projects-TwoTracks` (scenario «Java и Python», desktop board only), `Projects-Multi`, `Projects-Loading`, `ProjectType-List`,
`ProjectType-Loading`, `ProjectType-Submitted`, `ProjectType-NotFound`, `Impl-Hangman`, `Review-Done`,
`Impl-AT-Running`, `Impl-AT-Empty`, `Impl-AT-Unreachable`, `AtReport` (failed), `AtReport-Http`, `AtReport-All`,
`AtReport-Passed`, `AtReport-Unreachable`, `AtReport-Running`.
**Skipped** (layout identical to a board that is drawn; they still render wide via `layout`):
`Projects-Java6/Other` (same grid, different data), `Projects-Error` (notice in place of the
progress card, as Loading); `ProjectType-Empty/AddOther/Duplicate/Submitting/SubmitError/InvalidUrl`
(form-field states inside the same left column), `ProjectType-SubmittedMore` (as Submitted),
`ProjectType-LoadError` (as Loading); `Impl-NoDeploy/EditGithub/GithubTaken/EditDeploy` (inline edits
inside the same cards); other `Impl-AT-*` (same two-card row, different card content); `AtReport-RunError`,
`AtReport-Loading/LoadError` (as Running); `Review-Answer` (answer card in the same column); `AuthError-Failed/Expired`,
`DevLogin-*` (same card, different content); `Categories` onboarding.

**Tablet boards:** `Main`, `Repetition`, `Projects`, `ProjectType` — where the rail and the
2-column arrangements differ visibly from both phone and desktop. Other screens use the desktop
arrangement or a single column at tablet width.

Links on wide boards (breadcrumbs, cards, rows) point at the matching `-Desktop` board where one
exists, and the shell's nav at `-Desktop` / `-Tablet`, so Play stays in the wide layout.

## Workflow (keeping repo and canvas in sync)

The repo is the source of truth; the canvas is a preview of whatever is checked out. Mapping:
`design/<file>` in the repo = `project/<file>` in the canvas.

- **Design changes requested from Claude:** Claude updates both this folder and the canvas. Review
  the diff and commit.
- **Edits made directly in the canvas editor:** ask Claude to *save canvas to repo* before
  committing or switching branches — otherwise the next sync overwrites them.
- **Files edited by hand, branch switched or changes pulled:** ask Claude to *sync canvas from repo*.
- To compare a branch side by side, Claude can publish it to a separate canvas instead.

The canvas also keeps its own linear version history (no branches), so an overwritten state can be
recovered from there.

## Open questions

- **Profile** (see `meta/business-analytics/functionality/user-profiles.md` → Открытые вопросы and
  `meta/system-analytics/services/profile-service/index.md` → Доработки для Mini App): reviews on the
  profile; roles of other members (no endpoint); projects in the public profile (hidden for now);
  409 for a GitHub link taken by another profile — only on the unmerged profile-service branch
  `feature-update-patch-profile-endpoint-118`; until then the value is silently dropped with 200, and
  the app treats a 200 that comes back without the sent link as taken; names edited in the app are
  overwritten from Telegram on every login (`ProfileService.upsertProfile`); removing the GitHub link.

- Mapping is settled: «Не помню» = 0, «Отрывочно» = 2, «С пробелами» = 3, «Отлично» = 5.
  The updated next-question DTO provides predicted intervals in days, keyed by estimation.
- Whether "Повторить всё" / "Сдать проект" become Telegram's MainButton instead of in-page buttons
  (see Component decisions).
- Spec links on the project page currently point to each roadmap's root, not the project's page.
- **Autotests** (see `meta/business-analytics/functionality/project-autotests.md` → Открытые
  вопросы): mentor access to runs; showing results in the implementation list / public profile;
  tablet boards for the block and the report (no tablet boards, they follow mobile); report order and group titles (see the
  system-analytics doc → Открытые вопросы); whether the deploy card's «Доступность сайта по ссылке не
  проверяется» should now point to autotests.
