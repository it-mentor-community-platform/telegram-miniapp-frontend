import { readonly, ref } from 'vue'
import { ApiError, getMyProfile, updateMyProfile, type UpdateProfileRequestDto } from '../api'
import { toProfile, type Profile } from '../profile'

// Shared by the profile screen, the home header and the app shell, so a saved name shows
// everywhere at once.
const profile = ref<Profile>()
const loading = ref(false)
const failed = ref(false)

let request: Promise<void> | undefined

// The current user's profile. Call load() whenever a screen that shows it opens.
export function useMyProfile() {
  return {
    profile: readonly(profile),
    loading: readonly(loading),
    failed: readonly(failed),
    load,
    update,
  }
}

function load() {
  request ??= fetchProfile().finally(() => (request = undefined))
  return request
}

async function fetchProfile() {
  loading.value = true
  try {
    profile.value = toProfile(await getMyProfile())
    failed.value = false
  } catch (error) {
    // 404 (profile not created yet) is shown as a load failure too; a 401 lands here as well, but
    // the app shell already shows the expired screen for it.
    if (!(error instanceof ApiError)) {
      console.error('Unexpected profile error', error)
    }
    failed.value = true
  } finally {
    loading.value = false
  }
}

// Saves the given fields; the response replaces the profile. Rejects with the API error.
async function update(change: UpdateProfileRequestDto): Promise<Profile> {
  const updated = toProfile(await updateMyProfile(change))
  profile.value = updated
  return updated
}
