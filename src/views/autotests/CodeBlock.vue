<script setup lang="ts">
import { onScopeDispose, ref } from 'vue'
import Button from 'primevue/button'

// Raw HTTP request or response of a check, with a copy button (design/AtReport-Http.dc.html).
const props = defineProps<{
  label: string
  body: string
}>()

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
onScopeDispose(() => clearTimeout(timer))

async function copy() {
  try {
    await navigator.clipboard.writeText(props.body)
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied.value = false), 1500)
  } catch {
    // Clipboard denied: nothing to report, the text can still be selected.
  }
}
</script>

<template>
  <div class="flex min-w-0 flex-col overflow-hidden rounded-lg border border-surface bg-(--p-app-background)">
    <div class="flex items-center justify-between border-b border-surface py-0.5 pr-1 pl-2.5">
      <span class="text-note font-semibold text-muted-color">{{ label }}</span>
      <Button
        :icon="copied ? 'pi pi-check' : 'pi pi-copy'"
        :aria-label="copied ? 'Скопировано' : `Скопировать: ${label}`"
        severity="secondary"
        text
        class="size-9 text-muted-color"
        @click="copy"
      />
    </div>
    <!-- Wrapped lines, no horizontal scroll; capped at 12 lines, scrolling vertically. -->
    <pre class="max-h-54 overflow-y-auto p-2.5 font-mono text-xs/4.5 wrap-anywhere whitespace-pre-wrap text-(--p-tint-neutral-color)">{{ body }}</pre>
  </div>
</template>
