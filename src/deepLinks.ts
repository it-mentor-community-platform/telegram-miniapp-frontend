import type { RouteLocationRaw } from 'vue-router'

// Telegram deep links (`startapp=<code>`) mapped to routes; design/README.md → Telegram deep links.
// Only the profile codes are supported so far; any other code opens the app as usual.
export function deepLinkLocation(code: string): RouteLocationRaw | undefined {
  if (code === 'profile') {
    return { name: 'profile' }
  }
  const profileId = /^profile_(\d+)$/.exec(code)?.[1]
  if (profileId) {
    return { name: 'public-profile', params: { profileId } }
  }
  return undefined
}
