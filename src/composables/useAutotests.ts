import { computed, onScopeDispose, readonly, ref, shallowRef, toValue, type MaybeRefOrGetter } from 'vue'
import { ApiError, getTestRun, listTestRuns, startTestRun } from '../api'
import { autotestSuite, githubRepository, newestFirst, toTestRun, type TestRun } from '../autotests'
import type { Implementation } from '../roadmap'
import { session } from '../session'
import { telegramUser } from '../telegram'

// Runs take seconds: progress should visibly move while one goes.
export const POLL_INTERVAL_MS = 1000

// Autotest runs of one implementation, newest first, for the «Автотесты» block. Queued and running
// runs are polled until they end. Runs are found by the implementation's repository and project
// type, so runs against different deploy URLs share one history.
export function useAutotests(implementation: MaybeRefOrGetter<Implementation>) {
  const runs = shallowRef<TestRun[]>()
  const loading = ref(false)
  const failed = ref(false)
  const starting = ref(false)
  const startFailed = ref(false)

  const suite = computed(() => autotestSuite(toValue(implementation).projectType))
  const repository = computed(() => githubRepository(toValue(implementation).githubUrl))

  let timer: ReturnType<typeof setTimeout> | undefined
  let disposed = false
  onScopeDispose(() => {
    disposed = true
    clearTimeout(timer)
  })

  async function load() {
    const project = suite.value?.runnerProject
    if (!project) return
    loading.value = true
    try {
      // No repository to file runs under: nothing can match, and an unfiltered list is everyone's.
      const list = repository.value
        ? await listTestRuns({
            githubUsername: repository.value.owner,
            githubRepository: repository.value.repo,
            projectName: project,
          })
        : []
      runs.value = newestFirst(list.map(toTestRun))
      failed.value = false
      schedulePoll()
    } catch (error) {
      if (!(error instanceof ApiError)) console.error('Unexpected autotest runs error', error)
      failed.value = true
    } finally {
      loading.value = false
    }
  }

  function schedulePoll() {
    clearTimeout(timer)
    if (!disposed && runs.value?.some((run) => run.active)) {
      timer = setTimeout(poll, POLL_INTERVAL_MS)
    }
  }

  // A failed poll keeps the last state and tries again on the next tick.
  async function poll() {
    const active = runs.value?.filter((run) => run.active) ?? []
    const updates = await Promise.allSettled(active.map(async (run) => toTestRun(await getTestRun(run.id))))
    const byId = new Map(updates.flatMap((update) => (update.status === 'fulfilled' ? [[update.value.id, update.value]] : [])))
    runs.value = runs.value?.map((run) => byId.get(run.id) ?? run)
    schedulePoll()
  }

  // Resolves with the queued run, or undefined when the start has failed (startFailed).
  async function start(deployUrl: string): Promise<TestRun | undefined> {
    const current = toValue(implementation)
    const project = suite.value?.runnerProject
    if (!project || starting.value) return
    starting.value = true
    startFailed.value = false
    try {
      const telegramUserId = Number(session.user?.telegramUserId)
      const run = toTestRun(
        await startTestRun({
          deploy_base_url: deployUrl,
          project_name: project,
          telegram_user_id: telegramUserId || undefined,
          telegram_username: telegramUser?.username || undefined,
          github_username: repository.value?.owner,
          github_repository: repository.value?.repo,
          project_language: current.language,
        }),
      )
      runs.value = [run, ...(runs.value ?? [])]
      schedulePoll()
      return run
    } catch (error) {
      if (!(error instanceof ApiError)) console.error('Unexpected autotest start error', error)
      startFailed.value = true
    } finally {
      starting.value = false
    }
  }

  return {
    suite,
    runs,
    loading: readonly(loading),
    failed: readonly(failed),
    starting: readonly(starting),
    startFailed: readonly(startFailed),
    load,
    start,
  }
}
