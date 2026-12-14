<script setup lang="ts">
import Button from 'primevue/button'
import Message from 'primevue/message'

// Load failed (design/Profile-Error.dc.html, PublicProfile-Error.dc.html).
defineProps<{
  loading?: boolean
}>()

const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <Message severity="error" icon="pi pi-exclamation-circle" role="alert">
    <div class="flex flex-col items-start gap-3">
      <span>Не удалось загрузить профиль. Проверьте соединение и попробуйте ещё раз.</span>
      <Button
        label="Попробовать снова"
        icon="pi pi-refresh"
        severity="danger"
        variant="outlined"
        size="small"
        :loading="loading"
        @click="emit('retry')"
      />
    </div>
  </Message>
</template>
