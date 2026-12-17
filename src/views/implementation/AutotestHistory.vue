<script setup lang="ts">
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Tag from 'primevue/tag'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { failedText, formatRunTime, runOutcome, skippedText, type RunOutcome, type TestRun } from '../../autotests'

// Runs before the latest one, newest first: three rows, then «Показать все · N».
const props = defineProps<{
  runs: TestRun[]
  reportTo: (run: TestRun) => RouteLocationRaw
}>()

const COLLAPSED = 3
const expanded = ref(false)
const shown = computed(() => (expanded.value ? props.runs : props.runs.slice(0, COLLAPSED)))

function tag(run: TestRun): { label: string; class: string } {
  const outcome: RunOutcome = runOutcome(run)
  switch (outcome) {
    case 'queued': return { label: 'В очереди', class: 'tint-info' }
    case 'running': return { label: 'Выполняется', class: 'tint-info' }
    case 'error': return { label: 'Ошибка прогона', class: 'tint-neutral' }
    case 'unreachable': return { label: 'Деплой недоступен', class: 'tint-warn' }
    case 'failed': return { label: failedText(run.counts.failed), class: 'tint-error' }
    case 'skipped': return { label: skippedText(run.counts.skipped), class: 'tint-neutral' }
    case 'passed': return { label: 'Пройдено', class: 'tint-success' }
  }
}
</script>

<template>
  <Card class="overflow-hidden" :pt="{ body: { class: 'p-0' } }">
    <template #content>
      <h3 class="px-4 pt-3 pb-1 text-note font-semibold tracking-[0.04em] text-muted-color uppercase">
        Ранее · {{ runs.length }}
      </h3>
      <ul>
        <li v-for="(run, index) in shown" :key="run.id" :class="{ 'border-t border-surface': index > 0 }">
          <!-- Failed runs have no report: their row is not a link. -->
          <component
            :is="run.status === 'error' || run.status === 'queued' ? 'div' : RouterLink"
            v-bind="run.status === 'error' || run.status === 'queued' ? {} : { to: reportTo(run) }"
            class="focus-ring flex min-h-11 items-center gap-3 px-4 py-2.5 text-color"
            :class="{ 'hover:bg-row-hover': run.status !== 'error' && run.status !== 'queued' }"
          >
            <span class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span class="text-sm font-semibold">{{ formatRunTime(run.createdAt) }}</span>
              <span class="truncate text-note text-muted-color">{{ run.deployUrl }}</span>
            </span>
            <Tag :value="tag(run).label" :class="['shrink-0', tag(run).class]" />
            <i
              class="pi pi-chevron-right shrink-0 text-sm text-subtle-color"
              :class="{ invisible: run.status === 'error' || run.status === 'queued' }"
              aria-hidden="true"
            />
          </component>
        </li>
      </ul>
      <Button
        v-if="!expanded && runs.length > COLLAPSED"
        :label="`Показать все · ${runs.length}`"
        text
        class="min-h-11 w-full rounded-none border-t border-surface text-sm"
        @click="expanded = true"
      />
    </template>
  </Card>
</template>
