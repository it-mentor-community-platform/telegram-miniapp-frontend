import { computed, readonly, ref } from 'vue'
import { ApiError, getProfile, getUserProjectsSummary, NotFoundError } from '../api'
import { toProfile, type Profile } from '../profile'
import { buildRoadmapTracks, toLanguagesByProjectType, type RoadmapTrack } from '../roadmap'

// Another member's profile and roadmap progress, for the public profile page. Roles are not
// available for other members yet, so none are loaded. isOwn marks your own profile, which the page
// redirects away from, so its progress isn't loaded.
export function usePublicProfile(id: number, isOwn: (profile: Profile) => boolean) {
  const profile = ref<Profile>()
  const tracks = ref<RoadmapTrack[]>([])
  const loading = ref(false)
  const failed = ref(false)
  const notFound = ref(false)

  async function load() {
    loading.value = true
    try {
      const loaded = toProfile(await getProfile(id))
      if (isOwn(loaded)) {
        profile.value = loaded
        return
      }
      const summary = await getUserProjectsSummary(Number(loaded.telegramUserId))
      tracks.value = buildRoadmapTracks(toLanguagesByProjectType(summary))
      profile.value = loaded
      failed.value = false
    } catch (error) {
      if (error instanceof NotFoundError && !profile.value) {
        notFound.value = true
      } else {
        // A 401 also lands here, but the app shell already shows the expired screen for it.
        if (!(error instanceof ApiError)) {
          console.error('Unexpected public profile error', error)
        }
        failed.value = true
      }
    } finally {
      loading.value = false
    }
  }

  return {
    profile: readonly(profile),
    // computed rather than readonly(): RoadmapProgress takes plain (mutable-typed) step arrays.
    tracks: computed(() => tracks.value),
    loading: readonly(loading),
    failed: readonly(failed),
    notFound: readonly(notFound),
    load,
  }
}
