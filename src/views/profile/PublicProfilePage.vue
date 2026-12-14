<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import RoadmapProgress from '../../components/RoadmapProgress.vue'
import { usePublicProfile } from '../../composables/usePublicProfile'
import type { Profile } from '../../profile'
import { session } from '../../session'
import ContactsCard from './ContactsCard.vue'
import ProfileHeader from './ProfileHeader.vue'
import ProfileLoadError from './ProfileLoadError.vue'
import ProfileNotFound from './ProfileNotFound.vue'
import ProfileSkeleton from './ProfileSkeleton.vue'

// Another member's profile: name, contacts and roadmap progress (design/PublicProfile.dc.html).
// Roles aren't available for other members yet, so there are no role tags; the projects list is
// hidden for now.
const props = defineProps<{
  id: number
}>()

const router = useRouter()
// Your own id leads to your own profile, with editing.
const isOwn = (loaded: Profile) => loaded.telegramUserId === session.user?.telegramUserId
const { profile, tracks, loading, failed, notFound, load } = usePublicProfile(props.id, isOwn)
load()

watch(profile, (loaded) => {
  if (loaded && isOwn(loaded)) {
    router.replace({ name: 'profile' })
  }
})

const loadState = computed(() => {
  if (notFound.value) return 'not-found'
  if (profile.value) return 'loaded'
  return failed.value && !loading.value ? 'failed' : 'loading'
})
</script>

<template>
  <ProfileNotFound v-if="loadState === 'not-found'" />

  <div v-else class="flex flex-col gap-4">
    <template v-if="loadState === 'loaded' && profile">
      <ProfileHeader :profile="profile" />
      <ContactsCard :profile="profile" />

      <!-- Shown when the member has a project in a tracked language (roles are unknown, so this
           also stands in for "is a student"). -->
      <section v-if="tracks.length > 0" class="flex flex-col gap-2" aria-labelledby="profile-progress">
        <h2 id="profile-progress" class="px-1 text-meta font-semibold tracking-[0.04em] text-muted-color uppercase">
          Прогресс по роадмапам
        </h2>
        <Card>
          <template #content>
            <div class="flex flex-col gap-4">
              <RoadmapProgress v-for="track in tracks" :key="track.language" :label="track.label" :steps="track.steps" />
            </div>
          </template>
        </Card>
      </section>
    </template>

    <template v-else>
      <h1 class="sr-only">Профиль участника</h1>
      <ProfileLoadError v-if="loadState === 'failed'" :loading="loading" @retry="load" />
      <ProfileSkeleton v-else with-progress />
    </template>
  </div>
</template>
