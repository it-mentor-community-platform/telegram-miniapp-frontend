<script setup lang="ts">
import { ref } from 'vue'
import type { CheckResult, ReportCheck } from '../../autotests'
import CodeBlock from './CodeBlock.vue'

// One check of the report: result, text, duration, reason and «Запрос и ответ».
const props = defineProps<{
  check: ReportCheck
  // Root group checks have no scenario above them, so they are not indented.
  flat?: boolean
}>()

const RESULTS: Record<CheckResult, { label: string; icon: string; class: string; reason: string }> = {
  passed: { label: 'Успешно', icon: 'pi-check', class: 'tint-success', reason: 'text-muted-color' },
  failed: { label: 'Упала', icon: 'pi-times', class: 'tint-error', reason: 'text-(--p-tint-error-color)' },
  skipped: { label: 'Пропущена', icon: 'pi-minus', class: 'tint-neutral', reason: 'text-muted-color' },
}

const httpOpen = ref(false)
const hasHttp = Boolean(props.check.request || props.check.response)
</script>

<template>
  <li class="flex flex-col gap-1.5 py-2 pr-4" :class="flat ? 'pl-4' : 'pl-10.5'">
    <div class="flex items-start gap-2">
      <span
        role="img"
        :aria-label="RESULTS[check.result].label"
        class="mt-px flex size-4.5 shrink-0 items-center justify-center rounded-full"
        :class="RESULTS[check.result].class"
      >
        <i :class="`pi ${RESULTS[check.result].icon} text-[0.625rem] font-bold`" aria-hidden="true" />
      </span>
      <span class="min-w-0 flex-1 text-sm">{{ check.text }}</span>
      <span class="shrink-0 text-note/5 text-muted-color">{{ check.elapsed }}</span>
    </div>
    <p v-if="check.reason" class="ml-6.5 text-meta wrap-anywhere" :class="RESULTS[check.result].reason">{{ check.reason }}</p>
    <button
      v-if="hasHttp"
      type="button"
      class="focus-ring ml-4.5 inline-flex h-8 items-center gap-1 self-start rounded-md px-2 text-meta font-semibold text-primary hover:bg-row-hover"
      :aria-expanded="httpOpen"
      @click="httpOpen = !httpOpen"
    >
      <i class="pi pi-chevron-right text-xs transition-transform" :class="{ 'rotate-90': httpOpen }" aria-hidden="true" />
      Запрос и ответ
    </button>
    <div v-if="hasHttp && httpOpen" class="ml-6.5 flex flex-col gap-2">
      <CodeBlock label="Запрос" :body="check.request" />
      <CodeBlock label="Ответ" :body="check.response" />
    </div>
  </li>
</template>
