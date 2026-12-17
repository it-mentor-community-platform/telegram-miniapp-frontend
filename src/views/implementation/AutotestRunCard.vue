<script setup lang="ts">
import { computed, onScopeDispose, ref } from 'vue'
import Button from 'primevue/button'
import Card from 'primevue/card'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import ResultMeter from '../../components/ResultMeter.vue'
import RunStatusTag from '../../components/RunStatusTag.vue'
import { checksText, doneCount, formatDuration, formatRunTime, runDuration, runOutcome, type TestRun } from '../../autotests'

// The latest autotest run of an implementation (design/Implementation.dc.html, Impl-AT-*).
const props = defineProps<{
  run: TestRun
  reportTo: RouteLocationRaw
}>()

const WAIT_NOTE = 'Обычно прогон занимает несколько секунд. Можно уйти со страницы — результат сохранится в истории.'

const outcome = computed(() => runOutcome(props.run))

const title = computed(() => {
  const { total, failed, skipped } = props.run.counts
  switch (outcome.value) {
    case 'queued': return { text: 'Ждёт запуска' }
    case 'running': return { text: `${doneCount(props.run.counts)} из ${checksText(total)}` }
    case 'error': return { text: 'Прогон не выполнен' }
    case 'unreachable': return { text: 'Деплой недоступен', class: 'text-(--p-tint-warn-color)' }
    // «Упало 4 проверки из 496», «Упала 1 проверка из 496».
    case 'failed': return { text: `${failed % 10 === 1 && failed % 100 !== 11 ? 'Упала' : 'Упало'} ${checksText(failed)} из ${total}`, class: 'text-(--p-tint-error-color)' }
    case 'skipped': return { text: `Пропущено ${skipped} из ${total}` }
    case 'passed': return { text: `Все ${checksText(total)} пройдены`, class: 'text-(--p-tint-success-color)' }
  }
})

const note = computed(() => {
  switch (outcome.value) {
    case 'queued':
    case 'running':
      return WAIT_NOTE
    case 'error':
      return 'Сбой на стороне платформы — дело не в вашем деплое. Отчёта нет, запустите прогон ещё раз.'
    case 'unreachable':
      return 'Первая проверка не достучалась до деплоя, остальные пропущены. Убедитесь, что приложение запущено и открывается из интернета: localhost и адреса локальной сети не подходят.'
    default:
      return undefined
  }
})

// «идёт 4 с» ticks while the run is queued or running.
const now = ref(Date.now())
const ticker = setInterval(() => (now.value = Date.now()), 1000)
onScopeDispose(() => clearInterval(ticker))

const when = computed(() => {
  const time = formatRunTime(props.run.createdAt)
  if (props.run.active) {
    const elapsed = formatDuration(now.value - props.run.createdAt.getTime())
    return `Запущен ${time.charAt(0).toLowerCase()}${time.slice(1)} · идёт ${elapsed}`
  }
  const duration = props.run.status === 'completed' && runDuration(props.run)
  return duration ? `${time} · ${duration}` : time
})

// Queued runs have nothing to show yet; failed runs have no report.
const reportLabel = computed(() => {
  if (outcome.value === 'running') return 'Смотреть ход прогона'
  return props.run.status === 'completed' ? 'Открыть отчёт' : undefined
})
</script>

<template>
  <Card>
    <template #content>
      <div class="flex flex-col gap-3" aria-live="polite">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-note font-semibold tracking-[0.04em] text-muted-color uppercase">Последний прогон</h3>
          <RunStatusTag :status="run.status" />
        </div>
        <p class="text-xl/6.5 font-bold" :class="title.class">{{ title.text }}</p>
        <ResultMeter v-if="run.status !== 'error'" :counts="run.counts" :legend="run.status !== 'queued'" :running="run.active" />
        <p v-if="note" class="text-meta text-(--p-tint-neutral-color)">{{ note }}</p>
        <div class="flex min-w-0 flex-col gap-0.5 text-meta text-muted-color">
          <span>{{ when }}</span>
          <span class="truncate">{{ run.deployUrl }}</span>
        </div>
        <Button
          v-if="reportLabel"
          :as="RouterLink"
          :to="reportTo"
          :label="reportLabel"
          icon="pi pi-chevron-right"
          icon-pos="right"
          severity="secondary"
          variant="outlined"
          class="min-h-11 text-sm text-primary"
        />
      </div>
    </template>
  </Card>
</template>
