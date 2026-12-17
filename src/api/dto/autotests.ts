// api-tests-runner (https://github.com/it-mentor-community-platform/api-tests-runner), its
// `testrun` package: requests and responses of /api/api-tests-runner/tests.

// Test suites the runner has; the frontend offers runs only for the ones in src/autotests.ts.
export type TestRunProjectNameDto = 'CURRENCY_EXCHANGE' | 'TENNIS_SCOREBOARD' | 'CLOUD_FILE_STORAGE'

// PENDING: queued; FAILED: the runner itself failed (no report), not failed checks.
export type TestRunStatusDto = 'PENDING' | 'RUNNING' | 'FAILED' | 'COMPLETED'

export type TestResultStatusDto = 'PASSED' | 'FAILED' | 'SKIPPED'

export type TestRunProgressDto = {
  total: number
  passed: number
  failed: number
  skipped: number
}

// One check of a report.
export type TestResultDto = {
  // Go subtest path without the suite prefix, e.g. "currency/get/not_found/status_code_is_404".
  name: string
  status: TestResultStatusDto
  // Failure or skip reason; empty for passed checks.
  output: string
  // "<request> : <condition> => <check>", see the system-analytics doc → Группировка.
  description: string
  // Unix seconds.
  time: number
  // Milliseconds.
  elapsed: number
  // Raw HTTP texts; empty when the check sent no request (skipped).
  request: string
  response: string
}

// Body of GET /tests/{id}, items of GET /tests, body of POST /tests (201).
// Counters: the current runner sends them in `progress`; the version deployed on staging (Dec 2026)
// sends them at the top level instead. Both are read, `progress` first.
export type TestRunDto = {
  id: string
  deploy_base_url: string
  telegram_username: string | null
  telegram_user_id: number | null
  github_username: string | null
  github_repository: string | null
  project_language: string | null
  project_name: TestRunProjectNameDto
  // Unix seconds.
  created_at: number
  completed_at: number | null
  status: TestRunStatusDto
  error: string | null
  // Filled in as checks finish, complete once the run is COMPLETED.
  report: TestResultDto[] | null
  progress?: TestRunProgressDto | null
} & Partial<Record<keyof TestRunProgressDto, number | null>>

// Body of POST /tests. Optional fields identify the run for filtering; the runner checks nothing.
export type CreateTestRunRequestDto = {
  deploy_base_url: string
  project_name: TestRunProjectNameDto
  telegram_user_id?: number
  telegram_username?: string
  github_username?: string
  github_repository?: string
  project_language?: string
}

// Query of GET /tests: exact matches; the runner returns runs in no particular order.
export type TestRunFiltersDto = {
  githubUsername?: string
  githubRepository?: string
  projectName?: TestRunProjectNameDto
  telegramUserId?: number
  status?: TestRunStatusDto
}
