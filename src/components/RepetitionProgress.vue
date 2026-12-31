<script setup lang="ts">
import { computed } from 'vue'
import MeterGroup from 'primevue/metergroup'
import type { TopicProgress } from '../repetition'

const props = defineProps<{ progress: TopicProgress }>()
const items = computed(() => [
  { label: 'выучено', value: props.progress.learned, color: 'var(--p-repetition-learned)' },
  { label: 'в процессе', value: props.progress.inProgress, color: 'var(--p-repetition-studying)' },
  { label: 'новых', value: props.progress.fresh, color: 'var(--p-repetition-fresh)' },
])
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <MeterGroup
      :value="items"
      :max="Math.max(progress.total, 1)"
      aria-hidden="true"
      :pt="{ meters: { class: 'h-1.5 gap-0.5 bg-transparent' } }"
    >
      <template #meter="{ value }">
        <span
          v-if="value.value > 0"
          class="min-w-px rounded-full"
          :style="{ flex: `${value.value} 1 0`, backgroundColor: value.color }"
        />
      </template>
      <template #label><span hidden /></template>
    </MeterGroup>
    <ul class="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-color">
      <li v-for="item in items" :key="item.label" class="inline-flex items-center gap-1.25">
        <span class="size-2 rounded-xs" :style="{ backgroundColor: item.color }" aria-hidden="true" />
        <span><b class="font-semibold text-color">{{ item.value }}</b> {{ item.label }}</span>
      </li>
    </ul>
  </div>
</template>
