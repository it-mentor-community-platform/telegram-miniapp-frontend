<script setup lang="ts">
import { computed, onScopeDispose, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Message from 'primevue/message'
import Skeleton from 'primevue/skeleton'
import NotFoundState from '../../components/NotFoundState.vue'
import ResultMeter from '../../components/ResultMeter.vue'
import RunStatusTag from '../../components/RunStatusTag.vue'
import {
  autotestSuite,
  checksText,
  doneCount,
  formatDuration,
  formatRunTime,
  groupReport,
  runDuration,
  runOutcome,
  type ReportGroup,
  type ReportScenario,
} from '../../autotests'
import { useAutotests } from '../../composables/useAutotests'
import { useTestRun } from '../../composables/useTestRun'
import { projectTypeById } from '../../roadmap'
import ReportGroupCard, { type ResultFilter } from './ReportGroupCard.vue'

// Autotest report of one run (design/AtReport*.dc.html; grouping: system-analytics doc →
// «Группировка проверок в отчёте»).
const props = defineProps<{
  implementationId: number
  runId: string
}>()

const route = useRoute()
const router = useRouter()

const { implementation, run, loading, failed, notFound, load } = useTestRun(props.implementationId, props.runId)
load()

const projectType = computed(() => implementation.value && projectTypeById(implementation.value.projectType))
const suite = computed(() => implementation.value && autotestSuite(implementation.value.projectType))

// The URL's project type is only a readable prefix: a wrong one is replaced by the actual one.
watch(projectType, (type) => {
  if (type && type.slug !== route.params.projectType) {
    router.replace({ name: 'student-autotest-report', params: { ...route.params, projectType: type.slug }, query: route.query })
  }
})

const state = computed(() => {
  if (notFound.value || (implementation.value && !suite.value)) return 'not-found'
  if (run.value) return 'loaded'
  return failed.value && !loading.value ? 'failed' : 'loading'
})

const implementationTo = computed(() => ({
  name: 'student-implementation',
  params: { projectType: route.params.projectType, implementationId: props.implementationId },
}))

const outcome = computed(() => run.value && runOutcome(run.value))
const hasReport = computed(() => run.value?.status === 'completed')

// «идёт 4 с» ticks while the run is active.
const now = ref(Date.now())
const ticker = setInterval(() => (now.value = Date.now()), 1000)
onScopeDispose(() => clearInterval(ticker))

const details = computed(() => {
  const current = run.value!
  let duration = runDuration(current) ?? '—'
  if (current.active) duration = `идёт ${formatDuration(now.value - current.createdAt.getTime())}`
  if (current.status === 'error') duration = '—'
  return [
    { term: 'Деплой', value: current.deployUrl, truncate: true },
    { term: 'Запуск', value: formatRunTime(current.createdAt) },
    { term: 'Длительность', value: duration },
  ]
})

// ── Report ──

const groups = computed<ReportGroup[]>(() => (hasReport.value ? groupReport(run.value!.report, suite.value) : []))

const pickedFilter = ref<ResultFilter>()
const filter = computed<ResultFilter>(() => pickedFilter.value ?? (run.value?.counts.failed ? 'failed' : 'all'))

const filters = computed(() => {
  const counts = run.value!.counts
  return [
    { id: 'failed' as const, label: 'Упавшие', n: counts.failed, color: 'var(--p-result-failed)' },
    { id: 'skipped' as const, label: 'Пропущенные', n: counts.skipped, color: 'var(--p-result-skipped)' },
    { id: 'passed' as const, label: 'Успешные', n: counts.passed, color: 'var(--p-result-passed)' },
    { id: 'all' as const, label: 'Все', n: counts.total, color: undefined },
  ].filter((item) => item.n > 0)
})

const visibleGroups = computed(() =>
  groups.value.filter(
    (group) => filter.value === 'all' || group.scenarios.some((scenario) => scenario.checks.some((check) => check.result === filter.value)),
  ),
)

// Toggled groups and scenarios by key; untouched ones follow the defaults: groups open under a
// specific filter or with failures, scenarios open with failures.
const groupToggles = reactive(new Map<string, boolean>())
const scenarioToggles = reactive(new Map<string, boolean>())

function groupOpen(group: ReportGroup) {
  return groupToggles.get(group.key) ?? (filter.value !== 'all' || group.counts.failed > 0)
}

function scenarioOpen(scenario: ReportScenario) {
  return scenarioToggles.get(scenario.key) ?? scenario.counts.failed > 0
}

const successRate = computed(() => {
  const { total, passed } = run.value!.counts
  return total ? Math.floor((passed / total) * 100) : 0
})

// ── Run error: a new run with the same deploy URL ──

const restart = useAutotests(() => implementation.value!)

async function startAgain() {
  const next = await restart.start(run.value!.deployUrl)
  if (next) {
    router.push({ name: 'student-autotest-report', params: { ...route.params, runId: next.id } })
  }
}
</script>

<template>
  <NotFoundState
    v-if="state === 'not-found'"
    title="Отчёт не найден"
    text="Возможно, ссылка устарела или в ней опечатка. Все прогоны реализации — на её странице в блоке «Автотесты»."
    :action="{ label: 'К реализации', to: implementationTo }"
  />

  <h1 v-if="state !== 'not-found'" class="text-2xl/[1.875rem] font-bold">Отчёт автотестов</h1>
  <div v-if="state !== 'not-found'" class="flex flex-col gap-4 lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-x-6">
    <!-- Desktop: run card, summary and filter in a sticky left column. On the phone the column
         dissolves into the page stack. -->
    <div class="contents lg:sticky lg:top-0 lg:flex lg:min-w-0 lg:flex-col lg:gap-4">
      <template v-if="state === 'loading'">
        <Skeleton height="8rem" border-radius="0.75rem" />
        <div class="flex flex-col gap-2 max-lg:hidden">
          <Skeleton width="45%" height="1.125rem" />
          <Skeleton height="0.5rem" />
        </div>
      </template>

      <template v-else-if="state === 'loaded' && run && implementation && projectType">
        <Card class="overflow-hidden" :pt="{ body: { class: 'p-0' } }" aria-label="Прогон">
          <template #content>
            <div class="flex items-center justify-between gap-2 px-4 py-3">
              <span class="text-md font-semibold">{{ projectType.title }} · {{ implementation.language }}</span>
              <RunStatusTag :status="run.status" />
            </div>
            <dl>
              <div v-for="row in details" :key="row.term" class="flex justify-between gap-3 border-t border-surface px-4 py-2.5 text-sm">
                <dt class="shrink-0 text-muted-color">{{ row.term }}</dt>
                <dd class="min-w-0 font-medium" :class="{ truncate: row.truncate }">{{ row.value }}</dd>
              </div>
            </dl>
          </template>
        </Card>

        <template v-if="hasReport">
          <div class="flex flex-col gap-2">
            <span class="text-meta text-muted-color">
              <b class="font-semibold text-color">{{ checksText(run.counts.total) }}</b> · {{ successRate }}% успешно
            </span>
            <ResultMeter :counts="run.counts" />
          </div>

          <Message v-if="outcome === 'passed'" severity="success" icon="pi pi-check">
            <b>Все проверки пройдены.</b> Реализация выполняет все требования ТЗ, которые покрывают автотесты.
          </Message>
          <Message v-else-if="outcome === 'unreachable'" severity="warn" icon="pi pi-exclamation-triangle">
            <b>Деплой недоступен.</b> Остальные проверки пропущены. Убедитесь, что приложение запущено и открывается
            из интернета: localhost и адреса локальной сети не подходят.
          </Message>

          <!-- The filter stays reachable while scrolling: sticky on the phone, in the sticky column on desktop. -->
          <div class="report-filter sticky z-10 -mx-4 bg-(--p-app-background) px-4 py-2 md:-mx-6 md:px-6 lg:static lg:m-0 lg:flex lg:flex-col lg:gap-1 lg:p-0">
            <span class="hidden px-1 pb-1 text-note font-semibold tracking-[0.04em] text-muted-color uppercase lg:block">Показать</span>
            <div role="group" aria-label="Фильтр по результату" class="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              <button
                v-for="item in filters"
                :key="item.id"
                type="button"
                class="focus-ring inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold whitespace-nowrap lg:h-11 lg:justify-between lg:rounded-lg"
                :class="
                  item.id === filter
                    ? 'tint-success border-(--p-primary-color)'
                    : 'border-surface bg-(--p-card-background) text-(--p-tint-neutral-color) hover:bg-row-hover'
                "
                :aria-pressed="item.id === filter"
                @click="pickedFilter = item.id"
              >
                <span class="inline-flex items-center gap-1.5">
                  <span v-if="item.color" class="size-2 shrink-0 rounded-xs" :style="{ background: item.color }" aria-hidden="true" />
                  {{ item.label }}
                </span>
                <span
                  class="rounded-full px-1.5 py-px text-note/4"
                  :class="item.id === filter ? 'bg-(--p-tint-success-background) font-bold' : 'bg-emphasis text-muted-color'"
                >
                  {{ item.n }}
                </span>
              </button>
            </div>
          </div>
        </template>
      </template>
    </div>

    <div class="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-4">
      <div v-if="state === 'loading'" class="flex flex-col gap-3" aria-busy="true" aria-label="Загрузка отчёта">
        <div class="flex flex-col gap-2 lg:hidden" aria-hidden="true">
          <Skeleton width="45%" height="1.125rem" />
          <Skeleton height="0.5rem" />
        </div>
        <Skeleton width="80%" height="2.25rem" border-radius="1.125rem" class="lg:hidden" aria-hidden="true" />
        <Skeleton height="13.75rem" border-radius="0.75rem" aria-hidden="true" />
      </div>

      <Card v-else-if="state === 'failed'" role="alert">
        <template #content>
          <div class="flex flex-col items-center gap-3 px-5 py-4 text-center">
            <i class="pi pi-exclamation-circle text-[1.75rem] text-(--p-tint-error-color)" aria-hidden="true" />
            <span class="text-base font-semibold">Не удалось загрузить отчёт</span>
            <span class="text-sm text-muted-color">Проверьте соединение и попробуйте ещё раз.</span>
            <Button label="Повторить" severity="secondary" variant="outlined" class="min-h-11 text-sm" :loading="loading" @click="load" />
          </div>
        </template>
      </Card>

      <template v-else-if="state === 'loaded' && run">
        <Card v-if="run.active" aria-live="polite">
          <template #content>
            <div class="flex flex-col gap-3">
              <span class="text-xl/6.5 font-bold">
                {{ run.status === 'queued' ? 'Ждёт запуска' : `${doneCount(run.counts)} из ${checksText(run.counts.total)}` }}
              </span>
              <ResultMeter :counts="run.counts" :legend="run.status !== 'queued'" running />
              <p class="text-sm text-(--p-tint-neutral-color)">
                Отчёт появится, когда прогон завершится. Страницу можно закрыть — результат сохранится в истории реализации.
              </p>
            </div>
          </template>
        </Card>

        <Card v-else-if="run.status === 'error'" role="alert">
          <template #content>
            <div class="flex flex-col gap-3">
              <span class="text-xl/6.5 font-bold">Прогон не выполнен</span>
              <p class="text-sm text-(--p-tint-neutral-color)">Сбой на стороне платформы — дело не в вашем деплое. Отчёта у этого прогона нет.</p>
              <Button
                label="Запустить новый прогон"
                icon="pi pi-play"
                size="large"
                class="min-h-12 text-md"
                :loading="restart.starting.value"
                @click="startAgain"
              />
              <Message v-if="restart.startFailed.value" severity="error" icon="pi pi-exclamation-circle" role="alert">
                Не удалось запустить прогон. Проверьте соединение и попробуйте ещё раз.
              </Message>
              <span class="text-note text-muted-color">Новый прогон запустится с той же ссылкой на деплой.</span>
            </div>
          </template>
        </Card>

        <template v-else>
          <ReportGroupCard
            v-for="group in visibleGroups"
            :key="group.key"
            :group="group"
            :filter="filter"
            :open="groupOpen(group)"
            :scenario-open="scenarioOpen"
            @toggle="groupToggles.set(group.key, !groupOpen(group))"
            @toggle-scenario="(scenario) => scenarioToggles.set(scenario.key, !scenarioOpen(scenario))"
          />
          <p v-if="filter === 'failed'" class="px-1 text-meta text-muted-color">
            Показаны только сценарии с упавшими проверками. Остальные — в фильтре «Все».
          </p>
        </template>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* Below Telegram's header in fullscreen mode: the --tg-* safe areas can't be expressed in utilities. */
.report-filter {
  top: calc(var(--tg-safe-area-inset-top, 0px) + var(--tg-content-safe-area-inset-top, 0px));
}
</style>
