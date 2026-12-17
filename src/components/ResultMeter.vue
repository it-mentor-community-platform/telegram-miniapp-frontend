<script setup lang="ts">
import { computed } from 'vue'
import MeterGroup from 'primevue/metergroup'
import { doneCount, type ResultCounts } from '../autotests'

// Pass / fail / skip bar of an autotest run; the unfilled rest is the part still running.
const props = defineProps<{
  counts: ResultCounts
  // Counters under the bar: «488 успешно · 4 упало · 4 пропущено».
  legend?: boolean
  // Queued or running: the part still to go has moving stripes, the whole bar while nothing is done.
  running?: boolean
}>()

const items = computed(() => {
  const { total, passed, failed, skipped } = props.counts
  return [
    { label: 'успешно', value: passed, color: 'var(--p-result-passed)' },
    { label: failed === 1 ? 'упала' : 'упало', value: failed, color: 'var(--p-result-failed)' },
    { label: 'пропущено', value: skipped, color: 'var(--p-result-skipped)' },
    // The rest; a queued run may not know its total yet, and still gets a striped bar.
    { label: '', value: Math.max(0, total - doneCount(props.counts)) || (props.running && !doneCount(props.counts) ? 1 : 0), color: 'transparent' },
  ]
})

const ariaLabel = computed(() => {
  const { total, passed, failed, skipped } = props.counts
  const done = doneCount(props.counts)
  const results = `${passed} успешно, ${failed} ${items.value[1].label}, ${skipped} пропущено`
  return done < total ? `Выполнено ${done} из ${total}: ${results}` : `${total} проверок: ${results}`
})
</script>

<template>
  <div class="flex flex-col gap-3">
    <!-- Segments are sized by flex weight with a minimum width, so that 2 failed out of 496 stay
         visible; MeterGroup's own meters round them away to 0%. -->
    <MeterGroup
      :value="items"
      :max="Math.max(counts.total, 1)"
      :aria-label="ariaLabel"
      :dt="{ meters: { size: '0.5rem' } }"
      :pt="{ meters: { class: 'gap-0.5' } }"
    >
      <template #meter="{ value }">
        <!-- Segments grow smoothly as polled counters arrive. -->
        <span
          v-if="value.value > 0"
          class="min-w-0.75 transition-[flex-grow] duration-500 ease-out"
          :class="{ 'stripes animate-stripes motion-reduce:animate-none': running && !value.label }"
          :style="{ flex: `${value.value} 1 0`, backgroundColor: value.color }"
        />
      </template>
      <template #label><span hidden /></template>
    </MeterGroup>
    <ul v-if="legend" class="flex flex-wrap gap-x-3.5 gap-y-1 text-meta text-muted-color">
      <li v-for="item in items.slice(0, 3)" :key="item.color" class="inline-flex items-center gap-1.25">
        <span class="size-2 rounded-xs" :style="{ background: item.color }" aria-hidden="true" />
        <span><b class="font-semibold text-color">{{ item.value }}</b> {{ item.label }}</span>
      </li>
    </ul>
  </div>
</template>
