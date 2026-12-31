<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import Accordion from 'primevue/accordion'
import AccordionPanel from 'primevue/accordionpanel'
import AccordionHeader from 'primevue/accordionheader'
import AccordionContent from 'primevue/accordioncontent'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Dialog from 'primevue/dialog'
import Message from 'primevue/message'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import { BadRequestError, ConflictError, NotFoundError } from '../api'
import Breadcrumbs from '../components/Breadcrumbs.vue'
import RepetitionLoadError from '../components/RepetitionLoadError.vue'
import EmptyState from '../components/EmptyState.vue'
import NotFoundState from '../components/NotFoundState.vue'
import StatTiles from '../components/StatTiles.vue'
import RepetitionStatsSkeleton from '../components/RepetitionStatsSkeleton.vue'
import MarkdownAnswer from '../components/MarkdownAnswer.vue'
import { useBreadcrumbs } from '../composables/useBreadcrumbs'
import { useRepetitionTopic } from '../composables/useRepetitionTopic'
import { useRepetitionTopics } from '../composables/useRepetitionTopics'
import { getHandbookUrl, getQuestionStatus, getRepetitionStats } from '../repetition'

const route = useRoute()
const breadcrumbs = useBreadcrumbs()
const topicId = computed(() => {
  const value = String(route.params.topicId)
  const id = Number(value)
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(id) ? id : undefined
})
const { topic, loading, error, notFound, resetting, load, resetProgress } = useRepetitionTopic(topicId)
const {
  specializations, loading: catalogLoading, loadError: catalogError, pendingIds, actionErrors,
  load: loadCatalog, refresh: refreshCatalog, setSelected,
} = useRepetitionTopics()
const selected = computed(() => {
  if (!specializations.value) return undefined
  return specializations.value.some((group) => group.categories.some((item) => item.id === topicId.value && item.selected))
})
const pending = computed(() => topicId.value !== undefined && pendingIds.value.has(topicId.value))
const selectionError = computed(() => {
  const cause = topicId.value === undefined ? undefined : actionErrors.value.get(topicId.value)
  if (!cause) return undefined
  if (cause instanceof ConflictError) return 'Тема уже добавлена. Обновите данные.'
  if (cause instanceof NotFoundError) return 'Тема больше недоступна. Обновите данные.'
  return 'Не удалось изменить выбор темы. Проверьте соединение и попробуйте ещё раз.'
})
const stats = computed(() => getRepetitionStats(topic.value ? [topic.value] : []))
const canReview = computed(() => stats.value.available > 0 && !pending.value && !resetting.value && !loading.value)
const resetVisible = ref(false)
const resetError = ref('')
const visibleCount = ref(8)
const opened = ref<string>()
const statusStyles = {
  fresh: { dot: 'bg-(--p-repetition-fresh)', text: 'text-(--p-tint-info-color)' },
  due: { dot: 'bg-(--p-repetition-dot-due)', text: 'text-(--p-tint-warn-color)' },
  learned: { dot: 'bg-(--p-repetition-dot-learned)', text: 'text-(--p-tint-success-color)' },
  neutral: { dot: 'bg-(--p-repetition-dot-neutral)', text: 'text-muted-color' },
}
const questions = computed(() => topic.value?.questions.slice(0, visibleCount.value).map((question) => {
  const { label, tone } = getQuestionStatus(question, selected.value)
  return { ...question, status: label, styles: statusStyles[tone] }
}) ?? [])
const remaining = computed(() => Math.max(0, (topic.value?.questions.length ?? 0) - visibleCount.value))
const referenceUrl = computed(() => getHandbookUrl(topic.value?.interview_prep_website_url))

function questionCount(count: number) {
  const word = count % 100 >= 11 && count % 100 <= 14 ? 'вопросов'
    : count % 10 === 1 ? 'вопрос' : count % 10 >= 2 && count % 10 <= 4 ? 'вопроса' : 'вопросов'
  return `${count} ${word}`
}

function addTopic() {
  if (topicId.value !== undefined && selected.value === false) {
    void setSelected(topicId.value, true)
  }
}

async function refresh() {
  await Promise.all([load(), loadCatalog()])
}

function openReset() {
  resetError.value = ''
  resetVisible.value = true
}

async function confirmReset() {
  if (!resetVisible.value || !selected.value || pending.value || resetting.value) return
  resetError.value = ''
  try {
    const confirmed = await resetProgress()
    if (!confirmed) return
  } catch (cause) {
    resetError.value = cause instanceof NotFoundError
      ? 'Тема не найдена или сброс прогресса пока недоступен.'
      : cause instanceof BadRequestError
        ? 'Сервис отклонил запрос. Обновите данные темы и попробуйте ещё раз.'
        : 'Не удалось подтвердить сброс. Обновите данные темы перед повторной попыткой.'
    return
  }
  await refreshAfterReset()
}

async function refreshAfterReset() {
  resetVisible.value = false
  // A failed refresh must only retry the reads, never the confirmed reset.
  await Promise.all([load(), refreshCatalog()])
}

watch(topicId, (id) => {
  resetVisible.value = false
  visibleCount.value = 8
  opened.value = undefined
  if (id !== undefined) void loadCatalog()
}, { immediate: true })
</script>

<template>
  <div class="flex flex-1 flex-col gap-4">
    <Breadcrumbs :items="breadcrumbs" />
    <NotFoundState
      v-if="notFound" title="Тема не найдена" text="Возможно, тема была удалена или ссылка указана неверно."
      :action="{ label: 'Ко всем темам', to: { name: 'student-repetition-topics' } }"
    />
    <template v-else>
      <RepetitionLoadError v-if="error" text="Не удалось загрузить тему. Проверьте соединение и попробуйте ещё раз." :loading="loading" @retry="refresh" />
      <div v-if="!topic && loading" class="flex flex-col gap-4" role="status" aria-label="Загрузка темы" aria-busy="true">
        <div class="flex flex-col gap-2" aria-hidden="true">
          <div class="flex items-center gap-2.5">
            <Skeleton width="45%" height="1.875rem" /><Skeleton width="6rem" height="1.25rem" />
          </div>
          <Skeleton width="10rem" height="1.25rem" />
        </div>
        <div class="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_24.5rem] lg:gap-x-6 lg:gap-y-2">
          <aside class="flex flex-col gap-4 lg:col-start-2 lg:row-start-2" aria-hidden="true">
            <Card class="border-0 bg-transparent shadow-none lg:border lg:bg-(--p-card-background)" :pt="{ body: { class: 'p-0 lg:p-4' } }">
              <template #content><div class="flex flex-col gap-4"><RepetitionStatsSkeleton /><Skeleton height="3rem" border-radius="10px" /></div></template>
            </Card>
          </aside>
          <section class="flex min-w-0 flex-col gap-2 lg:contents">
            <h2 class="px-1 text-meta font-semibold tracking-[0.04em] text-muted-color uppercase lg:col-start-1 lg:row-start-1">Вопросы</h2>
            <Card class="overflow-hidden lg:col-start-1 lg:row-start-2" :pt="{ body: { class: 'p-0' } }">
              <template #content>
                <div v-for="(width, index) in ['85%', '70%', '90%', '60%', '78%', '66%']" :key="index" class="flex min-h-14 gap-3 border-surface px-4 py-3.5" :class="{ 'border-t': index > 0 }" aria-hidden="true">
                  <Skeleton shape="circle" size="0.5rem" class="mt-1.75 shrink-0" />
                  <div class="flex min-w-0 flex-1 flex-col gap-2 pt-0.75"><Skeleton :width="width" height="0.9375rem" /><Skeleton :width="index % 2 ? '28%' : '38%'" height="0.75rem" /></div>
                </div>
              </template>
            </Card>
          </section>
        </div>
      </div>

      <template v-if="topic && !error">
        <header class="flex flex-col items-start gap-2">
          <div class="flex flex-wrap items-center gap-2.5">
            <h1 class="text-2xl/7.5 font-bold wrap-anywhere">{{ topic.name }}</h1>
            <Tag :value="topic.specialization" severity="secondary" class="max-w-full wrap-anywhere" />
          </div>
          <a v-if="referenceUrl" :href="referenceUrl" target="_blank" rel="noopener noreferrer" class="focus-ring inline-flex items-center gap-1 rounded-border text-sm font-medium text-primary">
            Открыть в методичке <i class="pi pi-external-link text-xs" aria-hidden="true" />
          </a>
        </header>
        <div class="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_24.5rem] lg:gap-x-6 lg:gap-y-2">
          <aside class="flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-2" aria-label="Повторение темы">
            <Card :class="{ 'max-lg:border-0 max-lg:bg-transparent max-lg:shadow-none': selected }"
              :pt="{ body: { class: selected ? 'max-lg:p-0' : '' } }">
              <template #content>
                <div class="flex flex-col gap-4">
                  <template v-if="selected === undefined">
                    <Skeleton v-if="catalogLoading" height="7rem" aria-label="Загрузка состояния подписки" />
                    <p v-else class="text-sm text-muted-color">Не удалось узнать, добавлена ли тема на повторение.</p>
                  </template>
                  <template v-else-if="selected">
                    <StatTiles :items="stats.items" />
                    <div class="flex flex-col gap-1">
                      <Button :as="canReview ? RouterLink : 'BUTTON'" :to="canReview ? { name: 'student-repetition-review', query: { topic: topic.id } } : undefined"
                        :label="`Повторить тему · ${questionCount(stats.available)}`" icon="pi pi-play" class="min-h-12" :disabled="!canReview" />
                      <Button label="Сбросить прогресс" severity="secondary" text class="min-h-11" :disabled="pending || resetting || loading" aria-haspopup="dialog" @click="openReset" />
                    </div>
                  </template>
                  <template v-else>
                    <p class="text-sm text-muted-color">Просмотрите вопросы и ответы, а затем добавьте тему — вопросы будут попадать в очередь повторения по расписанию.</p>
                    <Button label="Добавить на повторение" icon="pi pi-plus" :loading="pending" @click="addTopic" />
                  </template>
                  <Message v-if="selectionError" severity="error" variant="simple" size="small" role="alert">{{ selectionError }}</Message>
                  <Message v-if="catalogError" severity="error" variant="simple" size="small" role="alert">Не удалось обновить состояние подписки.</Message>
                  <Button v-if="selectionError || catalogError" label="Обновить данные" icon="pi pi-refresh" severity="secondary" variant="outlined" size="small" :loading="catalogLoading" :disabled="pending" @click="loadCatalog" />
                </div>
              </template>
            </Card>
          </aside>

          <section class="flex min-w-0 flex-col gap-2 lg:contents" aria-labelledby="topic-questions-title">
            <h2 id="topic-questions-title" class="px-1 text-meta font-semibold tracking-[0.04em] text-muted-color uppercase lg:col-start-1 lg:row-start-1">Вопросы</h2>
            <EmptyState v-if="!topic.questions.length" class="lg:col-start-1 lg:row-start-2" title="Вопросов пока нет" text="Когда в теме появятся вопросы, они будут доступны здесь." icon="info" />
            <Card v-else class="overflow-hidden lg:col-start-1 lg:row-start-2" :pt="{ body: { class: 'p-0' } }">
              <template #content>
                <Accordion :key="topic.id" v-model:value="opened">
                  <AccordionPanel v-for="question in questions" :key="question.id" :value="String(question.id)">
                    <AccordionHeader :pt="{ root: { class: 'items-start gap-3 text-md font-medium' } }">
                      <span class="flex min-w-0 flex-1 items-start gap-3">
                        <span class="mt-1.5 size-2 shrink-0 rounded-full" :class="question.styles.dot" aria-hidden="true" />
                        <span class="flex min-w-0 flex-col gap-1">
                          <span class="wrap-anywhere">{{ question.title }}</span>
                          <span class="text-note font-medium" :class="question.styles.text">{{ question.status }}</span>
                        </span>
                      </span>
                    </AccordionHeader>
                    <AccordionContent>
                      <MarkdownAnswer :text="question.answer" :specialization="topic.specialization" class="pl-5" />
                    </AccordionContent>
                  </AccordionPanel>
                </Accordion>
                <Button v-if="remaining" :label="`Показать ещё ${questionCount(remaining)}`" text class="min-h-12 w-full rounded-none" @click="visibleCount = topic.questions.length" />
              </template>
            </Card>
          </section>
        </div>
        <Dialog
          v-if="selected" v-model:visible="resetVisible" modal :dismissable-mask="!resetting" :close-on-escape="!resetting"
          :show-header="false" :draggable="false" aria-labelledby="reset-title" aria-describedby="reset-text reset-note"
          class="m-0 w-full max-w-[440px] self-end rounded-t-2xl rounded-b-none md:self-center md:rounded-2xl"
          :pt="{ content: { class: 'px-5 pt-6 pb-[calc(1.75rem+var(--tg-safe-area-inset-bottom,0px)+var(--tg-content-safe-area-inset-bottom,0px))] md:pb-7' } }"
        >
          <div class="flex flex-col gap-3">
            <span class="tint-warn flex size-11 items-center justify-center rounded-full" aria-hidden="true">
              <i class="pi pi-refresh text-page" />
            </span>
            <h2 id="reset-title" class="text-[19px]/6.5 font-bold">Сбросить прогресс по теме?</h2>
            <p id="reset-text" class="text-md/5.5 wrap-anywhere">
              Все вопросы темы «{{ topic.name }}» ({{ questionCount(topic.all_questions) }}) снова станут новыми.
              Статусы «Выучен» и «К повторению» и расписание повторов удалятся.
            </p>
            <p id="reset-note" class="text-sm text-muted-color">Тема останется на повторении. Отменить сброс не получится.</p>
            <Message v-if="resetError" severity="error" role="alert">{{ resetError }}</Message>
          </div>
          <div class="mt-5 flex flex-col gap-2">
            <Button v-if="resetError" label="Обновить данные" icon="pi pi-refresh" class="min-h-12" @click="refreshAfterReset" />
            <Button v-else label="Сбросить прогресс" severity="danger" class="min-h-12" :loading="resetting" :disabled="resetting" @click="confirmReset" />
            <Button label="Отмена" severity="secondary" variant="outlined" class="min-h-12" autofocus :disabled="resetting" @click="resetVisible = false" />
          </div>
        </Dialog>
      </template>
    </template>
  </div>
</template>
