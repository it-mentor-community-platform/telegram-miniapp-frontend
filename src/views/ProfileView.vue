<script setup lang="ts">
import { computed, ref } from 'vue'
import Breadcrumbs from '../components/Breadcrumbs.vue'
import { useBreadcrumbs } from '../composables/useBreadcrumbs'
import { useMyProfile } from '../composables/useMyProfile'
import { session } from '../session'
import { telegramUser } from '../telegram'
import ContactsCard from './profile/ContactsCard.vue'
import ProfileHeader from './profile/ProfileHeader.vue'
import ProfileLoadError from './profile/ProfileLoadError.vue'
import ProfileSkeleton from './profile/ProfileSkeleton.vue'
import ShareProfileButton from './profile/ShareProfileButton.vue'

// My profile: name, roles and contacts with inline editing, and «Поделиться профилем». Roadmap
// progress and projects live in «Мои проекты». See design/Profile.dc.html and README → Profile data.
const breadcrumbs = useBreadcrumbs()
const { profile, loading, failed, load, update } = useMyProfile()
load()

// App.vue renders routes only for an authenticated session, so the user is always set here.
const roles = session.user!.roles
const photoUrl = telegramUser?.photo_url

// Only one field is edited at a time; opening one closes the other.
const editing = ref<'name' | 'github'>()

// Until the first response; later visits show the last data while it refreshes. A 404 (profile
// not created yet) is a load failure too.
const loadState = computed(() => {
  if (profile.value) return 'loaded'
  return failed.value && !loading.value ? 'failed' : 'loading'
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <Breadcrumbs :items="breadcrumbs" />

    <template v-if="loadState === 'loaded' && profile">
      <ProfileHeader
        :profile="profile"
        :roles="roles"
        :photo-url="photoUrl"
        editable
        :editing="editing === 'name'"
        :save="update"
        @edit="editing = 'name'"
        @close="editing = undefined"
      />
      <ContactsCard
        :profile="profile"
        editable
        :editing="editing === 'github'"
        :save="update"
        @edit="editing = 'github'"
        @close="editing = undefined"
      />
      <ShareProfileButton :profile-id="profile.id" />
    </template>

    <template v-else>
      <h1 class="sr-only">Мой профиль</h1>
      <ProfileLoadError v-if="loadState === 'failed'" :loading="loading" @retry="load" />
      <ProfileSkeleton v-else />
    </template>
  </div>
</template>
