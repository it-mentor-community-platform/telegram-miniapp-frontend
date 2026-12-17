<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import type { AutotestSuite } from '../../autotests'
import { isWebUrl } from '../../roadmap'

// Launch form of the «Автотесты» block (design/Implementation.dc.html, Impl-AT-InvalidUrl,
// Impl-AT-StartError). The URL is for this run only; it is not saved to the implementation.
const props = defineProps<{
  suite: AutotestSuite
  projectTitle: string
  // The implementation's deploy link, prefilled.
  deployUrl?: string
  // A run is queued or running: one at a time.
  busy: boolean
  // Runs are still loading, so whether one is active is not known yet.
  disabled: boolean
  starting: boolean
  startFailed: boolean
}>()

const emit = defineEmits<{
  start: [url: string]
}>()

const url = ref(props.deployUrl ?? '')
const invalid = ref(false)
const inputId = useId()
const hintId = useId()

// A deploy link saved on the page replaces the field, unless the student has typed another one.
watch(
  () => props.deployUrl,
  (next, previous) => {
    if (url.value === (previous ?? '')) url.value = next ?? ''
  },
)
watch(url, () => (invalid.value = false))

const empty = computed(() => !url.value.trim())

function onSubmit() {
  if (props.busy || props.disabled || props.starting || empty.value) return
  const value = url.value.trim()
  if (!isWebUrl(value)) {
    invalid.value = true
    return
  }
  emit('start', value)
}
</script>

<template>
  <Card>
    <template #content>
      <form class="flex flex-col gap-3.5" novalidate @submit.prevent="onSubmit">
        <p class="text-sm text-(--p-tint-neutral-color)">
          Около {{ suite.approxChecks }} проверок REST API по ТЗ «{{ projectTitle }}». Деплой должен быть доступен из интернета.
        </p>
        <Message severity="warn" icon="pi pi-exclamation-triangle" :pt="{ text: { class: 'text-meta font-normal' } }">
          {{ suite.dataWarning }}
        </Message>
        <div class="flex flex-col gap-1.5">
          <label :for="inputId" class="text-meta font-semibold text-(--p-tint-neutral-color)">Ссылка на деплой</label>
          <InputText
            :id="inputId"
            v-model="url"
            type="url"
            inputmode="url"
            autocomplete="off"
            placeholder="https://"
            :invalid="invalid"
            :disabled="busy"
            :aria-describedby="hintId"
            class="min-h-11"
            fluid
          />
          <Message v-if="invalid" severity="error" size="small" variant="simple" icon="pi pi-exclamation-circle" role="alert">
            Укажите полную ссылку, начиная с http:// или https://
          </Message>
          <span v-else :id="hintId" class="text-note text-muted-color">
            {{
              empty
                ? 'Укажите адрес, на котором запущено приложение. Ссылка нужна только для прогона и в реализацию не сохраняется.'
                : 'Ссылка нужна только для этого прогона и в реализацию не сохраняется.'
            }}
          </span>
        </div>
        <Button
          type="submit"
          :label="busy ? 'Прогон уже идёт' : 'Запустить автотесты'"
          :icon="busy ? 'pi pi-spinner pi-spin' : 'pi pi-play'"
          size="large"
          class="min-h-12 text-md"
          :loading="starting"
          :disabled="busy || disabled || empty"
        />
        <Message v-if="startFailed" severity="error" icon="pi pi-exclamation-circle" role="alert">
          Не удалось запустить прогон. Проверьте соединение и попробуйте ещё раз.
        </Message>
      </form>
    </template>
  </Card>
</template>
