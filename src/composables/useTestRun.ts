import { onScopeDispose, readonly, ref, shallowRef } from 'vue'
import { ApiError, BadRequestError, getMyProject, getTestRun, NotFoundError } from '../api'
import { autotestSuite, githubRepository, toTestRun, type TestRun } from '../autotests'
import { toImplementation, type Implementation } from '../roadmap'
import { POLL_INTERVAL_MS } from './useAutotests'
import { rememberImplementation } from './useImplementation'

// One autotest run of the current student's implementation, for the report page. Polled while
// queued or running. Not found: an unknown implementation or run, or a run of another repository
// or project type (the runner itself does not know whose runs are whose).
export function useTestRun(implementationId: number, runId: string) {
  const implementation = ref<Implementation>()
  const run = shallowRef<TestRun>()
  const loading = ref(false)
  const failed = ref(false)
  const notFound = ref(false)

  let timer: ReturnType<typeof setTimeout> | undefined
  let disposed = false
  onScopeDispose(() => {
    disposed = true
    clearTimeout(timer)
  })

  async function load() {
    loading.value = true
    try {
      const [project, runDto] = await Promise.all([getMyProject(implementationId), getTestRun(runId)])
      const loaded = rememberImplementation(toImplementation(project))
      const repository = githubRepository(loaded.githubUrl)
      const ours =
        runDto.project_name === autotestSuite(loaded.projectType)?.runnerProject &&
        repository !== undefined &&
        runDto.github_username === repository.owner &&
        runDto.github_repository === repository.repo
      implementation.value = loaded
      if (!ours) {
        notFound.value = true
        return
      }
      run.value = toTestRun(runDto)
      failed.value = false
      schedulePoll()
    } catch (error) {
      // A run id that is not a UUID is a 400.
      if (error instanceof NotFoundError || error instanceof BadRequestError) {
        notFound.value = true
      } else {
        if (!(error instanceof ApiError)) console.error('Unexpected autotest run error', error)
        failed.value = true
      }
    } finally {
      loading.value = false
    }
  }

  function schedulePoll() {
    clearTimeout(timer)
    if (!disposed && run.value?.active) {
      timer = setTimeout(poll, POLL_INTERVAL_MS)
    }
  }

  async function poll() {
    try {
      run.value = toTestRun(await getTestRun(runId))
    } catch {
      // Keep the last state; the next tick tries again.
    }
    schedulePoll()
  }

  return {
    implementation: readonly(implementation),
    run,
    loading: readonly(loading),
    failed: readonly(failed),
    notFound: readonly(notFound),
    load,
  }
}
