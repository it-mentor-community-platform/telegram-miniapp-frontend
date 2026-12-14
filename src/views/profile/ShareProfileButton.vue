<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import { profileDeepLink } from '../../profile'
import { isTelegram, shareToTelegram } from '../../telegram'

// «Поделиться профилем»: in Telegram, the share picker with the profile_<id> deep link; in a regular
// browser, copies the website link (design/Profile-Web.dc.html).
const props = defineProps<{
  profileId: number
}>()

const router = useRouter()

const webPath = computed(() => router.resolve({ name: 'public-profile', params: { profileId: props.profileId } }).href)
const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | undefined

onBeforeUnmount(() => clearTimeout(copiedTimer))

async function share() {
  if (isTelegram) {
    shareToTelegram(profileDeepLink(props.profileId))
    return
  }
  try {
    await navigator.clipboard.writeText(new URL(webPath.value, window.location.origin).href)
    copied.value = true
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => (copied.value = false), 3000)
  } catch (error) {
    console.error('Could not copy the profile link', error)
  }
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <Button
      :label="isTelegram ? 'Поделиться профилем' : 'Скопировать ссылку на профиль'"
      :icon="isTelegram ? 'pi pi-share-alt' : 'pi pi-link'"
      variant="outlined"
      size="large"
      class="min-h-12"
      @click="share"
    />
    <span v-if="copied" role="status" class="flex items-center justify-center gap-1.5 text-meta text-primary">
      <i class="pi pi-check text-xs" aria-hidden="true" />
      Ссылка скопирована · {{ webPath }}
    </span>
  </div>
</template>
