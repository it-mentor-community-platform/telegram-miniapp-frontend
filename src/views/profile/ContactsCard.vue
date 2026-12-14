<script setup lang="ts">
import { nextTick, ref, useId, useTemplateRef, watch } from 'vue'
import Button from 'primevue/button'
import Card from 'primevue/card'
import InputGroup from 'primevue/inputgroup'
import InputGroupAddon from 'primevue/inputgroupaddon'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import { ApiError, BadRequestError, ConflictError } from '../../api'
import { githubUrl, telegramUrl, type Profile } from '../../profile'
import { isValidUsername, toUsername, USERNAME_FORMAT_ERRORS } from '../../usernames'

// Telegram (read-only) and GitHub links; on your own profile also the inline GitHub editor
// (design/Profile.dc.html, Profile-EditGithub, -GithubInvalid, -GithubTaken, -Saving, -SaveError,
// Profile-Empty, Profile-NoTelegram).
const props = defineProps<{
  profile: Profile
  editable?: boolean
  // Owned by the page, so only one field is open at a time.
  editing?: boolean
  // Resolves with the saved profile.
  save?: (change: { github_profile_url: string }) => Promise<Profile>
}>()

const emit = defineEmits<{ edit: []; close: [] }>()

const TAKEN = 'Этот GitHub уже привязан к другому профилю'

const draft = ref('')
const error = ref<string>()
const saveFailed = ref(false)
const saving = ref(false)

const inputId = useId()
const input = useTemplateRef<{ $el: HTMLInputElement }>('input')

// Editing the field clears its error.
watch(draft, () => (error.value = undefined))

watch(
  () => props.editing,
  async (editing) => {
    if (!editing) {
      return
    }
    draft.value = props.profile.githubUsername
    error.value = undefined
    saveFailed.value = false
    await nextTick()
    input.value?.$el.focus()
  },
  { immediate: true },
)

// A pasted link or @username is cut down to the username as it's typed.
function onInput(value: string | undefined) {
  draft.value = toUsername('github', value ?? '')
}

async function onSave() {
  if (saving.value || !props.save) {
    return
  }
  const username = draft.value.replace(/\/$/, '')
  // Unchanged (including still empty): nothing to send.
  if (username === props.profile.githubUsername) {
    emit('close')
    return
  }
  // An empty value can't be saved: removing the GitHub link is not supported.
  if (!isValidUsername('github', username)) {
    error.value = USERNAME_FORMAT_ERRORS.github
    return
  }

  saving.value = true
  saveFailed.value = false
  try {
    const saved = await props.save({ github_profile_url: githubUrl(username) })
    // profile-service versions without the 409 drop a taken link silently and answer 200 with the
    // old value; treat that as taken too.
    if (saved.githubUsername.toLowerCase() !== username.toLowerCase()) {
      error.value = TAKEN
      return
    }
    emit('close')
  } catch (saveError) {
    if (saveError instanceof ConflictError) {
      error.value = TAKEN
    } else if (saveError instanceof BadRequestError) {
      error.value = USERNAME_FORMAT_ERRORS.github
    } else {
      if (!(saveError instanceof ApiError)) {
        console.error('Unexpected GitHub link save error', saveError)
      }
      saveFailed.value = true
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <Card class="overflow-hidden" :pt="{ body: { class: 'p-0' } }">
    <template #content>
      <section aria-labelledby="profile-contacts">
        <h2 id="profile-contacts" class="px-4 pt-3.5 pb-0.5 text-meta font-semibold text-(--p-tint-neutral-color)">Контакты</h2>

        <!-- Telegram: read-only, kept in sync from Telegram. -->
        <div class="flex items-center gap-3 px-4 py-2.5">
          <span class="tint-neutral flex size-9 shrink-0 items-center justify-center self-start rounded-[0.625rem] mt-0.5" aria-hidden="true">
            <i class="pi pi-telegram" />
          </span>
          <div class="flex min-w-0 flex-1 flex-col gap-0.5">
            <span class="text-note text-muted-color">Telegram</span>
            <a
              v-if="profile.telegramUsername"
              :href="telegramUrl(profile.telegramUsername)"
              target="_blank"
              rel="noopener"
              class="focus-ring flex min-h-6 min-w-0 items-center gap-1.5 self-start rounded-border text-md font-medium text-primary"
            >
              <span class="truncate">t.me/{{ profile.telegramUsername }}</span>
              <i class="pi pi-external-link shrink-0 text-xs" aria-hidden="true" />
            </a>
            <span v-else class="text-md text-muted-color">Не указан</span>
            <span v-if="editable" class="flex items-center gap-1.5 text-note text-muted-color">
              <i class="pi pi-info-circle text-xs" aria-hidden="true" />
              {{
                profile.telegramUsername
                  ? 'Обновляется из Telegram'
                  : 'Появится, когда вы зададите username в настройках Telegram'
              }}
            </span>
          </div>
        </div>

        <!-- GitHub -->
        <div class="flex flex-col gap-3 border-t border-surface px-4 pt-2.5 pb-3">
          <div class="flex items-center gap-3">
            <span class="tint-neutral flex size-9 shrink-0 items-center justify-center rounded-[0.625rem]" aria-hidden="true">
              <i class="pi pi-github" />
            </span>
            <div class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span class="text-note text-muted-color">GitHub</span>
              <template v-if="!editing">
                <a
                  v-if="profile.githubUsername"
                  :href="githubUrl(profile.githubUsername)"
                  target="_blank"
                  rel="noopener"
                  class="focus-ring flex min-h-6 min-w-0 items-center gap-1.5 self-start rounded-border text-md font-medium text-primary"
                >
                  <span class="truncate">github.com/{{ profile.githubUsername }}</span>
                  <i class="pi pi-external-link shrink-0 text-xs" aria-hidden="true" />
                </a>
                <template v-else>
                  <span class="text-md text-muted-color">Не указан</span>
                  <span v-if="editable" class="text-note text-muted-color">Подставится из первого сданного проекта</span>
                </template>
              </template>
            </div>
            <Button
              v-if="editable && !editing && profile.githubUsername"
              icon="pi pi-pencil"
              severity="secondary"
              variant="outlined"
              class="size-11 shrink-0"
              aria-label="Изменить ссылку на GitHub"
              @click="emit('edit')"
            />
          </div>

          <Button
            v-if="editable && !editing && !profile.githubUsername"
            label="Добавить GitHub"
            icon="pi pi-plus"
            variant="outlined"
            class="min-h-11 text-sm"
            @click="emit('edit')"
          />

          <form v-if="editing" class="flex flex-col gap-3" novalidate :aria-busy="saving" @submit.prevent="onSave">
            <div class="flex flex-col gap-1.5">
              <InputGroup>
                <InputGroupAddon class="text-md">github.com/</InputGroupAddon>
                <InputText
                  :id="inputId"
                  ref="input"
                  :model-value="draft"
                  aria-label="Username на GitHub"
                  placeholder="username"
                  autocomplete="off"
                  autocapitalize="off"
                  spellcheck="false"
                  :invalid="Boolean(error)"
                  :disabled="saving"
                  @update:model-value="onInput"
                />
              </InputGroup>
              <Message v-if="error" severity="error" size="small" variant="simple" icon="pi pi-exclamation-circle" role="alert">
                {{ error }}
              </Message>
              <small v-else class="text-note text-muted-color">Только username, без ссылки на репозиторий</small>
            </div>

            <Message v-if="saveFailed" severity="error" icon="pi pi-exclamation-circle" role="alert">
              Не удалось сохранить. Попробуйте ещё раз.
            </Message>

            <div class="grid grid-cols-2 gap-2">
              <Button label="Отмена" severity="secondary" variant="outlined" class="min-h-11 text-sm" :disabled="saving" @click="emit('close')" />
              <Button type="submit" label="Сохранить" class="min-h-11 text-sm" :loading="saving" />
            </div>
          </form>
        </div>
      </section>
    </template>
  </Card>
</template>
