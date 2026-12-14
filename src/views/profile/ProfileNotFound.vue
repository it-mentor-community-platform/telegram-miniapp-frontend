<script setup lang="ts">
import NotFoundState from '../../components/NotFoundState.vue'
</script>

<template>
  <!-- A non-numeric id or a backend 404 (design/PublicProfile-NotFound.dc.html). Profiles are never
       deleted, so the text doesn't suggest that. -->
  <NotFoundState
    title="Профиль не найден"
    text="Проверьте ссылку — возможно, в ней ошибка."
    :action="{ label: 'На главную', to: { name: 'home' } }"
  />
</template>
