<script setup lang="ts">
import { ref, watch } from 'vue'
import Avatar from 'primevue/avatar'

// A person's avatar: their photo when there is one, initials otherwise or if the photo fails to load.
// Decorative — the name is always shown or read next to it. Size and text classes come from the caller.
const props = defineProps<{
  initials: string
  photoUrl?: string
}>()

const failed = ref(false)
watch(
  () => props.photoUrl,
  () => (failed.value = false),
)
</script>

<template>
  <Avatar
    v-if="photoUrl && !failed"
    :image="photoUrl"
    shape="circle"
    class="tint-success overflow-hidden"
    aria-hidden="true"
    @error="failed = true"
  />
  <Avatar v-else :label="initials" shape="circle" class="tint-success" aria-hidden="true" />
</template>
