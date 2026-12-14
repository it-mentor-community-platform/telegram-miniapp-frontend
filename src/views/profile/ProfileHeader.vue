<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Tag from 'primevue/tag'
import { ApiError } from '../../api'
import { NAME_MAX_LENGTH, profileInitials, profileTitle, type Profile } from '../../profile'
import type { Role } from '../../session'
import { roleTags } from '../../user'

// Avatar, name and role tags; on your own profile also the inline name editor
// (design/Profile.dc.html, Profile-EditName, Profile-NameInvalid).
const props = defineProps<{
  profile: Profile
  roles?: readonly Role[]
  // Telegram photo; only known for the current user.
  photoUrl?: string
  // Your own profile: the pencil and the editor. `editing` is owned by the page, so only one
  // field is open at a time.
  editable?: boolean
  editing?: boolean
  save?: (change: { first_name: string; last_name: string }) => Promise<unknown>
}>()

const emit = defineEmits<{ edit: []; close: [] }>()

const first = ref('')
const last = ref('')
const error = ref<string>()
const saveFailed = ref(false)
const saving = ref(false)

const firstId = useId()
const lastId = useId()
const firstInput = useTemplateRef<{ $el: HTMLInputElement }>('firstInput')

const title = computed(() => profileTitle(props.profile))
const initials = computed(() => profileInitials(props.profile))

watch(first, () => (error.value = undefined))

// Opening the editor (here or from the page) starts from the saved values.
watch(
  () => props.editing,
  async (editing) => {
    if (!editing) {
      return
    }
    first.value = props.profile.firstName
    last.value = props.profile.lastName
    error.value = undefined
    saveFailed.value = false
    await nextTick()
    firstInput.value?.$el.focus()
  },
  { immediate: true },
)

async function onSave() {
  if (saving.value || !props.save) {
    return
  }
  const firstName = first.value.trim()
  const lastName = last.value.trim()
  if (firstName === '') {
    error.value = 'Укажите имя'
    return
  }
  // Unchanged: nothing to send.
  if (firstName === props.profile.firstName && lastName === props.profile.lastName) {
    emit('close')
    return
  }

  saving.value = true
  saveFailed.value = false
  try {
    await props.save({ first_name: firstName, last_name: lastName })
    emit('close')
  } catch (saveError) {
    if (!(saveError instanceof ApiError)) {
      console.error('Unexpected profile name save error', saveError)
    }
    saveFailed.value = true
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <Card>
    <template #content>
      <section class="flex flex-col gap-4" aria-label="Профиль">
        <div class="flex items-center gap-3.5">
          <Avatar
            :image="photoUrl"
            :label="photoUrl ? undefined : initials"
            shape="circle"
            class="tint-success size-16 shrink-0 text-[1.375rem] font-semibold"
            :aria-label="photoUrl ? 'Фото профиля' : undefined"
            :aria-hidden="photoUrl ? undefined : 'true'"
          />
          <div class="flex min-w-0 flex-1 flex-col gap-2">
            <h1 v-if="!editing" class="text-page font-bold wrap-anywhere">{{ title }}</h1>
            <h1 v-else class="sr-only">{{ title }}</h1>
            <div v-if="roles && roles.length > 0" class="flex flex-wrap gap-1.5">
              <Tag
                v-for="role in roles"
                :key="role"
                :value="roleTags[role].label"
                :severity="roleTags[role].severity"
                :class="roleTags[role].class"
              />
            </div>
          </div>
          <Button
            v-if="editable && !editing"
            icon="pi pi-pencil"
            severity="secondary"
            variant="outlined"
            class="size-11 shrink-0 self-start"
            aria-label="Изменить имя"
            @click="emit('edit')"
          />
        </div>

        <form v-if="editing" class="flex flex-col gap-3" novalidate :aria-busy="saving" @submit.prevent="onSave">
          <div class="flex flex-col gap-1.5">
            <label :for="firstId" class="text-meta font-semibold text-(--p-tint-neutral-color)">Имя</label>
            <InputText
              :id="firstId"
              ref="firstInput"
              v-model="first"
              autocomplete="given-name"
              :maxlength="NAME_MAX_LENGTH"
              :invalid="Boolean(error)"
              :disabled="saving"
              fluid
            />
            <Message v-if="error" severity="error" size="small" variant="simple" icon="pi pi-exclamation-circle" role="alert">
              {{ error }}
            </Message>
          </div>
          <div class="flex flex-col gap-1.5">
            <label :for="lastId" class="text-meta font-semibold text-(--p-tint-neutral-color)">Фамилия</label>
            <InputText
              :id="lastId"
              v-model="last"
              autocomplete="family-name"
              placeholder="Необязательно"
              :maxlength="NAME_MAX_LENGTH"
              :disabled="saving"
              fluid
            />
          </div>

          <Message v-if="saveFailed" severity="error" icon="pi pi-exclamation-circle" role="alert">
            Не удалось сохранить. Попробуйте ещё раз.
          </Message>

          <div class="grid grid-cols-2 gap-2">
            <Button label="Отмена" severity="secondary" variant="outlined" class="min-h-11 text-sm" :disabled="saving" @click="emit('close')" />
            <Button type="submit" label="Сохранить" class="min-h-11 text-sm" :loading="saving" />
          </div>
        </form>
      </section>
    </template>
  </Card>
</template>
