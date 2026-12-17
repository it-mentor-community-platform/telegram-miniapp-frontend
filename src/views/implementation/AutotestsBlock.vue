<script setup lang="ts">
import { computed, useId } from 'vue'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Skeleton from 'primevue/skeleton'
import type { RouteLocationRaw } from 'vue-router'
import type { AutotestSuite, TestRun } from '../../autotests'
import { useAutotests } from '../../composables/useAutotests'
import type { Implementation, ProjectType } from '../../roadmap'
import AutotestHistory from './AutotestHistory.vue'
import AutotestLaunchCard from './AutotestLaunchCard.vue'
import AutotestRunCard from './AutotestRunCard.vue'

// «Автотесты» on the implementation page (design/README.md → Project autotests): launch form, the
// latest run and earlier ones. Shown only for project types with a suite, in builds with the
// runner key.
const props = defineProps<{
  implementation: Implementation
  projectType: ProjectType
  suite: AutotestSuite
}>()

const { runs, loading, failed, starting, startFailed, load, start } = useAutotests(() => props.implementation)
load()

const titleId = useId()
const latest = computed(() => runs.value?.[0])
const earlier = computed(() => runs.value?.slice(1) ?? [])
const busy = computed(() => runs.value?.some((run) => run.active) ?? false)

function reportTo(run: TestRun): RouteLocationRaw {
  return {
    name: 'student-autotest-report',
    params: { projectType: props.projectType.slug, implementationId: props.implementation.id, runId: run.id },
  }
}
</script>

<template>
  <!-- Desktop: pulled up by the heading and its gap (1.125rem + 0.5rem), so that the first card lines
       up with the left column's and the heading sits in the header row's empty right side. -->
  <section class="flex min-w-0 flex-col gap-2 lg:col-start-2 lg:row-start-2 lg:-mt-6.5" :aria-labelledby="titleId">
    <h2 :id="titleId" class="px-1 text-meta font-semibold tracking-[0.04em] text-muted-color uppercase">Автотесты</h2>
    <div class="flex flex-col gap-4">
      <AutotestLaunchCard
        :suite="suite"
        :project-title="projectType.title"
        :deploy-url="implementation.deployUrl"
        :busy="busy"
        :disabled="!runs && !failed"
        :starting="starting"
        :start-failed="startFailed"
        @start="start"
      />

      <Card v-if="failed && !runs" role="alert">
        <template #content>
          <div class="flex flex-col items-start gap-2.5">
            <span class="flex gap-2 text-sm text-(--p-tint-neutral-color)">
              <i class="pi pi-exclamation-circle mt-0.5 text-(--p-tint-error-color)" aria-hidden="true" />
              Не удалось загрузить прогоны
            </span>
            <Button label="Повторить" severity="secondary" variant="outlined" class="min-h-10 text-sm" :loading="loading" @click="load" />
          </div>
        </template>
      </Card>

      <Card v-else-if="!runs" aria-busy="true" aria-label="Загрузка прогонов">
        <template #content>
          <div class="flex flex-col gap-3" aria-hidden="true">
            <Skeleton width="8.75rem" height="1.25rem" />
            <Skeleton height="0.5rem" />
            <Skeleton width="70%" height="0.875rem" />
          </div>
        </template>
      </Card>

      <div v-else-if="!latest" class="flex gap-3 rounded-(--p-card-border-radius) border border-dashed border-(--p-form-field-border-color) bg-(--p-card-background) p-4">
        <i class="pi pi-play-circle mt-0.5 text-lg text-muted-color" aria-hidden="true" />
        <span class="flex flex-col gap-0.5">
          <span class="text-md font-semibold">Прогонов ещё не было</span>
          <span class="text-meta text-muted-color">Запустите автотесты — результат и отчёт появятся здесь.</span>
        </span>
      </div>

      <AutotestRunCard v-else :run="latest" :report-to="reportTo(latest)" />

      <AutotestHistory v-if="earlier.length" :runs="earlier" :report-to="reportTo" />
    </div>
  </section>
</template>
