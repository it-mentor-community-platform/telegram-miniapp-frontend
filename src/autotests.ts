// Project autotests (api-tests-runner): suites per project type, the run model and the report
// grouping. See meta/business-analytics/functionality/project-autotests.md and
// meta/system-analytics/functionality/project-autotests.md → «Группировка проверок в отчёте».

import type { RoadmapProjectDto, TestResultDto, TestRunDto, TestRunProjectNameDto } from './api'

export type AutotestSuite = {
  runnerProject: TestRunProjectNameDto
  // «Около 500 проверок REST API по ТЗ …».
  approxChecks: number
  // Data the tests create in the student's deploy, for the warning above the launch button.
  dataWarning: string
  // Report groups: first `name` segment → resource path, in display order.
  resources: [segment: string, title: string][]
}

// Only project types listed here show the block; the runner also has TENNIS_SCOREBOARD and
// CLOUD_FILE_STORAGE suites, not offered until they have their own dictionaries and copy.
const SUITES: Partial<Record<RoadmapProjectDto, AutotestSuite>> = {
  CURRENCY_EXCHANGE: {
    runnerProject: 'CURRENCY_EXCHANGE',
    approxChecks: 500,
    dataWarning: 'Тесты добавляют и изменяют валюты и обменные курсы в базе вашего деплоя.',
    resources: [
      ['currencies', '/currencies'],
      ['currency', '/currency/{code}'],
      ['exchange_rates', '/exchangeRates'],
      ['exchange_rate', '/exchangeRate/{pair}'],
      ['exchange', '/exchange'],
    ],
  },
}

export function autotestSuite(projectType: RoadmapProjectDto): AutotestSuite | undefined {
  return SUITES[projectType]
}

// ── Runs ──

export type RunStatus = 'queued' | 'running' | 'completed' | 'error'
export type CheckResult = 'passed' | 'failed' | 'skipped'

export type ResultCounts = {
  total: number
  passed: number
  failed: number
  skipped: number
}

export type TestRun = {
  id: string
  deployUrl: string
  status: RunStatus
  // Queued or running: polled until it ends.
  active: boolean
  createdAt: Date
  completedAt?: Date
  // total is the suite size; passed + failed + skipped grow while the run goes.
  counts: ResultCounts
  report: TestResultDto[]
  // Completed, but the first check found the deploy unreachable and the rest were skipped.
  deployUnreachable: boolean
}

const STATUSES: Record<TestRunDto['status'], RunStatus> = {
  PENDING: 'queued',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'error',
}

const RESULTS: Record<string, CheckResult> = { PASSED: 'passed', FAILED: 'failed', SKIPPED: 'skipped' }

// Unknown statuses count as failed, so a check is never silently dropped.
export function checkResult(check: TestResultDto): CheckResult {
  return RESULTS[check.status?.trim()] ?? 'failed'
}

export const DEPLOY_CHECK = 'deploy_is_reachable'

export function toTestRun(dto: TestRunDto): TestRun {
  const status = STATUSES[dto.status] ?? 'error'
  const report = dto.report ?? []
  const counts: ResultCounts = {
    total: dto.progress?.total ?? dto.total ?? 0,
    passed: dto.progress?.passed ?? dto.passed ?? 0,
    failed: dto.progress?.failed ?? dto.failed ?? 0,
    skipped: dto.progress?.skipped ?? dto.skipped ?? 0,
  }
  // Counters missing altogether: count the report.
  if (!counts.total && report.length) {
    counts.total = report.length
    for (const check of report) counts[checkResult(check)]++
  }
  const deployCheck = report.find((check) => check.name.trim() === DEPLOY_CHECK)
  return {
    id: dto.id,
    deployUrl: dto.deploy_base_url,
    status,
    active: status === 'queued' || status === 'running',
    createdAt: new Date(dto.created_at * 1000),
    completedAt: dto.completed_at ? new Date(dto.completed_at * 1000) : undefined,
    counts,
    report,
    deployUnreachable: status === 'completed' && deployCheck !== undefined && checkResult(deployCheck) === 'failed',
  }
}

export function doneCount(counts: ResultCounts) {
  return counts.passed + counts.failed + counts.skipped
}

// How a run ended, for titles, tags and banners.
export type RunOutcome = 'queued' | 'running' | 'error' | 'unreachable' | 'failed' | 'skipped' | 'passed'

export function runOutcome(run: TestRun): RunOutcome {
  if (run.status !== 'completed') return run.status
  if (run.deployUnreachable) return 'unreachable'
  if (run.counts.failed) return 'failed'
  if (run.counts.skipped) return 'skipped'
  return 'passed'
}

// Newest first: the runner returns runs unordered.
export function newestFirst(runs: TestRun[]): TestRun[] {
  return [...runs].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
}

// Owner and repository of a GitHub URL; runs are filed under them (github_username /
// github_repository), so every run of the implementation shares one history.
export function githubRepository(url: string): { owner: string; repo: string } | undefined {
  const match = /github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/i.exec(url.trim())
  return match ? { owner: match[1], repo: match[2] } : undefined
}

// ── Russian text ──

// plural(5, 'проверка', 'проверки', 'проверок') → "5 проверок".
export function plural(n: number, one: string, few: string, many: string) {
  const mod10 = n % 10
  const mod100 = n % 100
  const word = mod10 === 1 && mod100 !== 11 ? one : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? few : many
  return `${n} ${word}`
}

export const checksText = (n: number) => plural(n, 'проверка', 'проверки', 'проверок')
export const failedText = (n: number) => plural(n, 'упала', 'упали', 'упало')
export const skippedText = (n: number) => plural(n, 'пропущена', 'пропущены', 'пропущено')
export const scenariosText = (n: number) => plural(n, 'сценарий', 'сценария', 'сценариев')

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

// "Сегодня, 14:32", "Вчера, 09:05", "15 декабря, 21:04", "2 декабря 2025, 11:26".
export function formatRunTime(date: Date, now = new Date()) {
  const time = `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (sameDay(date, now)) return `Сегодня, ${time}`
  if (sameDay(date, yesterday)) return `Вчера, ${time}`
  const year = date.getFullYear() === now.getFullYear() ? '' : ` ${date.getFullYear()}`
  return `${date.getDate()} ${MONTHS[date.getMonth()]}${year}, ${time}`
}

// "9 с", "2 мин 5 с".
export function formatDuration(ms: number) {
  const seconds = Math.max(0, Math.round(ms / 1000))
  return seconds < 60 ? `${seconds} с` : `${Math.floor(seconds / 60)} мин ${seconds % 60} с`
}

// Undefined while the run has not finished.
export function runDuration(run: TestRun) {
  return run.completedAt && formatDuration(run.completedAt.getTime() - run.createdAt.getTime())
}

// "24 мс", "10 с"; skipped checks did not run.
export function formatElapsed(check: TestResultDto) {
  if (checkResult(check) === 'skipped') return '—'
  return check.elapsed >= 1000 ? `${Math.round(check.elapsed / 1000)} с` : `${check.elapsed} мс`
}

// ── Report grouping (system-analytics doc → «Группировка проверок в отчёте») ──

export type ReportCheck = {
  name: string
  result: CheckResult
  text: string
  elapsed: string
  reason: string
  request: string
  response: string
}

export type ReportScenario = {
  // `name` without the last segment; empty in the root group.
  key: string
  request: string
  condition: string
  checks: ReportCheck[]
  counts: ResultCounts
}

export type ReportGroup = {
  // First `name` segment; empty for the root group «Деплой».
  key: string
  title: string
  root: boolean
  // The root group has one scenario with an empty key and no title.
  scenarios: ReportScenario[]
  counts: ResultCounts
}

const RESULT_RANK: Record<CheckResult, number> = { failed: 0, skipped: 1, passed: 2 }
const METHODS = ['get', 'post', 'put', 'patch', 'delete']

function countResults(results: CheckResult[]): ResultCounts {
  const counts = { total: results.length, passed: 0, failed: 0, skipped: 0 }
  for (const result of results) counts[result]++
  return counts
}

// Part of a description before the first "=>", or undefined without one.
function descriptionHead(description: string) {
  const index = description.indexOf('=>')
  return index < 0 ? undefined : description.slice(0, index).trim()
}

function checkText(check: TestResultDto) {
  const description = check.description.trim()
  const index = description.indexOf('=>')
  if (index >= 0) return description.slice(index + 2).trim()
  return description || check.name.trim().split('/').at(-1)!
}

// The most frequent head among the checks (tie: the longest), split at the first " : ".
function scenarioTitle(key: string, checks: TestResultDto[]) {
  const frequency = new Map<string, number>()
  for (const check of checks) {
    const head = descriptionHead(check.description)
    if (head) frequency.set(head, (frequency.get(head) ?? 0) + 1)
  }
  const best = [...frequency].sort(([a, m], [b, n]) => n - m || b.length - a.length)[0]?.[0]
  if (!best) return { request: key, condition: '' }
  const index = best.indexOf(' : ')
  return index < 0 ? { request: best, condition: '' } : { request: best.slice(0, index), condition: best.slice(index + 3) }
}

function scenarioRank(scenario: ReportScenario) {
  return scenario.counts.failed ? 0 : scenario.counts.skipped ? 1 : 2
}

function methodRank(key: string) {
  const index = METHODS.indexOf(key.split('/')[1])
  return index < 0 ? METHODS.length : index
}

function successRank(key: string) {
  return key.split('/')[2] === 'success' ? 0 : 1
}

export function groupReport(report: readonly TestResultDto[], suite: AutotestSuite | undefined): ReportGroup[] {
  const order = (suite?.resources ?? []).map(([segment]) => segment)
  const titles = new Map(suite?.resources)

  // group key → scenario key → checks with their report position
  const groups = new Map<string, Map<string, { check: TestResultDto; index: number }[]>>()
  report.forEach((check, index) => {
    const segments = check.name.trim().split('/')
    const root = segments.length === 1
    const groupKey = root ? '' : segments[0]
    const scenarioKey = root ? '' : segments.slice(0, -1).join('/')
    const scenarios = groups.get(groupKey) ?? groups.set(groupKey, new Map()).get(groupKey)!
    const checks = scenarios.get(scenarioKey) ?? scenarios.set(scenarioKey, []).get(scenarioKey)!
    checks.push({ check, index })
  })

  const groupRank = (key: string) => {
    if (key === '') return -1
    const index = order.indexOf(key)
    return index < 0 ? order.length : index
  }

  return [...groups]
    .sort(([a], [b]) => groupRank(a) - groupRank(b) || a.localeCompare(b))
    .map(([groupKey, scenarioMap]) => {
      const root = groupKey === ''
      const scenarios = [...scenarioMap].map(([key, entries]): ReportScenario => {
        const sorted = entries
          .map(({ check, index }) => ({ check, index, result: checkResult(check) }))
          .sort((a, b) => RESULT_RANK[a.result] - RESULT_RANK[b.result] || a.index - b.index)
        return {
          key,
          ...(root ? { request: '', condition: '' } : scenarioTitle(key, entries.map(({ check }) => check))),
          counts: countResults(sorted.map(({ result }) => result)),
          checks: sorted.map(({ check, result }) => ({
            name: check.name,
            result,
            // The root group has no scenario title, so its checks show the whole description.
            text: root ? check.description.trim() || check.name.trim() : checkText(check),
            elapsed: formatElapsed(check),
            reason: check.output.trim(),
            request: check.request,
            response: check.response,
          })),
        }
      })
      scenarios.sort(
        (a, b) =>
          scenarioRank(a) - scenarioRank(b) ||
          methodRank(a.key) - methodRank(b.key) ||
          successRank(a.key) - successRank(b.key) ||
          a.key.localeCompare(b.key),
      )
      return {
        key: groupKey,
        title: root ? 'Деплой' : (titles.get(groupKey) ?? groupKey),
        root,
        scenarios,
        counts: countResults(scenarios.flatMap((scenario) => scenario.checks.map((check) => check.result))),
      }
    })
}
