<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Breadcrumbs from '../components/Breadcrumbs.vue'
import NotFoundState from '../components/NotFoundState.vue'
import { useBreadcrumbs } from '../composables/useBreadcrumbs'
import AutotestReportPage from './autotests/AutotestReportPage.vue'

const route = useRoute()
const breadcrumbs = useBreadcrumbs()

// Backend IDs are positive integers and run IDs UUIDs; anything else is not found without a request.
const implementationId = computed(() => {
  const param = String(route.params.implementationId)
  return /^\d+$/.test(param) ? Number(param) : undefined
})
const runId = computed(() => {
  const param = String(route.params.runId)
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(param) ? param : undefined
})
</script>

<template>
  <div class="flex flex-1 flex-col gap-4">
    <Breadcrumbs :items="breadcrumbs" />
    <AutotestReportPage
      v-if="implementationId && runId"
      :key="`${implementationId}/${runId}`"
      :implementation-id="implementationId"
      :run-id="runId"
    />
    <NotFoundState
      v-else
      title="Отчёт не найден"
      text="Возможно, ссылка устарела или в ней опечатка. Все ваши реализации — на страницах проектов в разделе «Мои проекты»."
      :action="{ label: 'К моим проектам', to: { name: 'student-projects' } }"
    />
  </div>
</template>
