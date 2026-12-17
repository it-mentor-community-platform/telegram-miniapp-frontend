<script setup lang="ts">
import Tag from 'primevue/tag'
import type { RunStatus } from '../autotests'

defineProps<{
  status: RunStatus
}>()

const tags: Record<RunStatus, { label: string; class: string }> = {
  queued: { label: 'В очереди', class: 'tint-info' },
  running: { label: 'Выполняется', class: 'tint-info' },
  completed: { label: 'Завершён', class: 'tint-neutral' },
  error: { label: 'Ошибка прогона', class: 'tint-error' },
}
</script>

<template>
  <Tag :class="['shrink-0 gap-1.5', tags[status].class]">
    <!-- A pulsing dot while the run is queued or running. -->
    <span
      class="size-1.5 rounded-full bg-current"
      :class="{ 'animate-pulse motion-reduce:animate-none': status === 'queued' || status === 'running' }"
      aria-hidden="true"
    />{{ tags[status].label }}
  </Tag>
</template>
