<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Breadcrumbs from '../components/Breadcrumbs.vue'
import { useBreadcrumbs } from '../composables/useBreadcrumbs'
import ProfileNotFound from './profile/ProfileNotFound.vue'
import PublicProfilePage from './profile/PublicProfilePage.vue'

const route = useRoute()
const breadcrumbs = useBreadcrumbs()

// Profile ids are positive integers; anything else is not found without a request.
const id = computed(() => {
  const param = String(route.params.profileId)
  return /^\d+$/.test(param) ? Number(param) : undefined
})
</script>

<template>
  <div class="flex flex-1 flex-col gap-4">
    <Breadcrumbs :items="breadcrumbs" />
    <PublicProfilePage v-if="id" :key="id" :id="id" />
    <ProfileNotFound v-else />
  </div>
</template>
