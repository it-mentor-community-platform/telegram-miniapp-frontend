<script setup lang="ts">
import { computed } from 'vue'
import Tag from 'primevue/tag'
import { checksText, failedText, scenariosText, skippedText, type CheckResult, type ReportGroup, type ReportScenario } from '../../autotests'
import ReportCheckRow from './ReportCheckRow.vue'

export type ResultFilter = CheckResult | 'all'

// One resource of the report: a collapsible group of collapsible scenarios (design/AtReport.dc.html).
// Counters ignore the filter; scenarios without checks that pass the filter are left out by the
// parent's `visible`.
const props = defineProps<{
  group: ReportGroup
  filter: ResultFilter
  open: boolean
  scenarioOpen: (scenario: ReportScenario) => boolean
}>()

const emit = defineEmits<{
  toggle: []
  toggleScenario: [scenario: ReportScenario]
}>()

function visibleChecks(scenario: ReportScenario) {
  return props.filter === 'all' ? scenario.checks : scenario.checks.filter((check) => check.result === props.filter)
}

const scenarios = computed(() =>
  props.group.scenarios
    .map((scenario) => ({ scenario, checks: visibleChecks(scenario) }))
    .filter(({ checks }) => checks.length > 0),
)

const subtitle = computed(() => {
  const { total, failed, skipped } = props.group.counts
  const parts = [checksText(total)]
  if (!props.group.root) parts.push(scenariosText(props.group.scenarios.length))
  if (!failed && !skipped) parts.push('все успешно')
  return parts.join(' · ')
})

function scenarioSubtitle({ counts }: ReportScenario) {
  if (!counts.failed && !counts.skipped) return `${checksText(counts.total)} · все успешно`
  const parts = [counts.failed && failedText(counts.failed), counts.skipped && skippedText(counts.skipped)].filter(Boolean)
  return `${parts.join(' · ')} из ${counts.total}`
}
</script>

<template>
  <section class="tile flex flex-col overflow-hidden" :aria-label="group.title">
    <button
      type="button"
      class="focus-ring flex min-h-13 items-center gap-2.5 bg-(--p-app-background) px-4 py-3 text-left"
      :aria-expanded="open"
      @click="emit('toggle')"
    >
      <span class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span :class="group.root ? 'text-md font-semibold' : 'font-mono text-sm/5 font-medium'">{{ group.title }}</span>
        <span class="text-note/4 text-muted-color">{{ subtitle }}</span>
      </span>
      <Tag v-if="group.counts.failed" :value="failedText(group.counts.failed)" class="tint-error shrink-0" />
      <Tag v-if="group.counts.skipped" :value="skippedText(group.counts.skipped)" class="tint-neutral shrink-0" />
      <i class="pi pi-chevron-down shrink-0 text-sm text-muted-color transition-transform" :class="{ 'rotate-180': open }" aria-hidden="true" />
    </button>

    <template v-if="open">
      <div v-for="{ scenario, checks } in scenarios" :key="scenario.key" class="flex flex-col border-t border-surface">
        <!-- Root group: its checks sit directly under the header. -->
        <ul v-if="group.root" class="flex flex-col pb-2">
          <ReportCheckRow v-for="check in checks" :key="check.name" :check="check" flat />
        </ul>
        <template v-else>
          <button
            type="button"
            class="focus-ring flex min-h-11 items-start gap-2.5 px-4 py-3 text-left hover:bg-row-hover"
            :aria-expanded="scenarioOpen(scenario)"
            @click="emit('toggleScenario', scenario)"
          >
            <i
              class="pi pi-chevron-right mt-1 shrink-0 text-sm text-muted-color transition-transform"
              :class="{ 'rotate-90': scenarioOpen(scenario) }"
              aria-hidden="true"
            />
            <span class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span class="text-sm font-semibold wrap-anywhere">
                <span class="font-mono text-meta font-medium">{{ scenario.request }}</span>
                <template v-if="scenario.condition"> : {{ scenario.condition }}</template>
              </span>
              <span class="text-note/4" :class="scenario.counts.failed ? 'text-(--p-tint-error-color)' : 'text-muted-color'">
                {{ scenarioSubtitle(scenario) }}
              </span>
            </span>
          </button>
          <ul v-if="scenarioOpen(scenario)" class="flex flex-col pb-2">
            <ReportCheckRow v-for="check in checks" :key="check.name" :check="check" />
            <li v-if="checks.length < scenario.checks.length" class="py-1 pr-4 pl-10.5 text-note/4 text-muted-color">
              Скрыто фильтром: {{ checksText(scenario.checks.length - checks.length) }}
            </li>
          </ul>
        </template>
      </div>
    </template>
  </section>
</template>
