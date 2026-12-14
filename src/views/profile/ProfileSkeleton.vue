<script setup lang="ts">
import Card from 'primevue/card'
import Skeleton from 'primevue/skeleton'

// First load of a profile (design/Profile-Loading.dc.html, PublicProfile-Loading.dc.html).
defineProps<{
  // Someone else's profile also has the roadmap progress card.
  withProgress?: boolean
}>()
</script>

<template>
  <div class="flex flex-col gap-4" aria-busy="true" aria-label="Загрузка профиля">
    <Card aria-hidden="true">
      <template #content>
        <div class="flex items-center gap-3.5">
          <Skeleton shape="circle" size="4rem" class="shrink-0" />
          <div class="flex flex-1 flex-col gap-2.5">
            <Skeleton width="62%" height="1.5rem" />
            <div class="flex gap-1.5">
              <Skeleton width="4rem" height="1.25rem" />
              <Skeleton width="3.5rem" height="1.25rem" />
            </div>
          </div>
        </div>
      </template>
    </Card>

    <Card class="overflow-hidden" :pt="{ body: { class: 'p-0' } }" aria-hidden="true">
      <template #content>
        <Skeleton width="4.5rem" height="0.875rem" class="mx-4 mt-4 mb-1" />
        <div
          v-for="(width, index) in ['55%', '65%']"
          :key="width"
          class="flex min-h-14 items-center gap-3 px-4 py-2.5"
          :class="{ 'border-t border-surface': index > 0 }"
        >
          <Skeleton width="2.25rem" height="2.25rem" border-radius="0.625rem" class="shrink-0" />
          <div class="flex flex-1 flex-col gap-1.5">
            <Skeleton width="4rem" height="0.75rem" />
            <Skeleton :width="width" height="0.9375rem" />
          </div>
        </div>
      </template>
    </Card>

    <div v-if="withProgress" class="flex flex-col gap-2" aria-hidden="true">
      <Skeleton width="11.25rem" height="0.875rem" class="mx-1" />
      <Card>
        <template #content>
          <div class="flex flex-col gap-4">
            <div v-for="width in ['7rem', '8rem']" :key="width" class="flex flex-col gap-2.5">
              <div class="flex items-center justify-between">
                <Skeleton :width="width" height="0.875rem" />
                <Skeleton width="2.5rem" height="0.875rem" />
              </div>
              <Skeleton height="0.5rem" />
            </div>
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
