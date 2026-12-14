import { profileInitials, profileTitle, type Profile } from './profile'
import type { CurrentUser, Role } from './session'

// Role tags next to the user's name (home header, app shell).
export const roleTags: Record<Role, { label: string; severity?: 'success' | 'info'; class?: string }> = {
  STUDENT: { label: 'Студент', severity: 'success' },
  MENTOR: { label: 'Ментор', severity: 'info' },
  ADMIN: { label: 'Админ', class: 'tint-help' },
}

export function initials(user: CurrentUser) {
  return `${user.firstName.charAt(0)}${user.lastName?.charAt(0) ?? ''}`
}

export function fullName(user: CurrentUser) {
  return [user.firstName, user.lastName].filter(Boolean).join(' ')
}

// The current user's name for the home header and the app shell: from the profile once it's loaded
// (it can be edited there), from Telegram init data until then.
export function userNames(user: CurrentUser, profile: Profile | undefined) {
  if (profile) {
    const title = profileTitle(profile)
    return { firstName: profile.firstName || title, fullName: title, initials: profileInitials(profile) }
  }
  return { firstName: user.firstName, fullName: fullName(user), initials: initials(user) }
}
