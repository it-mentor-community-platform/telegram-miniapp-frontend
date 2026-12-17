import axios from 'axios'
import { toApiError } from './client'
import type { CreateTestRunRequestDto, TestRunDto, TestRunFiltersDto } from './dto/autotests'

// api-tests-runner through the gateway. It authenticates by its own API key, not by the user's
// access token, so it has a client of its own: no X-Access-Token, and its 401 (a wrong key) is not
// an expired session. The key is not a secret and ships in the bundle until a backend proxy calls
// the runner instead (see README → Backend API specs).
const runnerKey = import.meta.env.VITE_API_TESTS_RUNNER_KEY

// Builds without a key (prod) don't show autotests at all.
export const autotestsAvailable = Boolean(runnerKey)

const runnerClient = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/api/api-tests-runner`,
  timeout: 15_000,
  headers: { Authorization: `Bearer ${runnerKey}` },
})

runnerClient.interceptors.response.use(undefined, (error: unknown) => Promise.reject(toApiError(error)))

// Queues a run; resolves with it in PENDING. Rejects with BadRequestError for a missing field.
export async function startTestRun(request: CreateTestRunRequestDto): Promise<TestRunDto> {
  const response = await runnerClient.post<TestRunDto>('/tests', request)
  return response.data
}

// Rejects with NotFoundError for an unknown id and BadRequestError for one that isn't a UUID.
export async function getTestRun(id: string): Promise<TestRunDto> {
  const response = await runnerClient.get<TestRunDto>(`/tests/${encodeURIComponent(id)}`)
  return response.data
}

// Unordered, with full reports.
export async function listTestRuns(filters: TestRunFiltersDto): Promise<TestRunDto[]> {
  const response = await runnerClient.get<TestRunDto[]>('/tests', { params: filters })
  return response.data
}
