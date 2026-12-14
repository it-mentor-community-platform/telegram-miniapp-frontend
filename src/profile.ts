import type { ProfileResponseDto } from './api'
import { telegramAppUrl } from './telegram'
import { usernameFromUrl } from './usernames'

// A member's profile (design/README.md → Profile data). Empty strings stand for absent details.
export type Profile = {
  id: number
  telegramUserId: string
  firstName: string
  lastName: string
  telegramUsername: string
  githubUsername: string
}

export const NAME_MAX_LENGTH = 64

export function toProfile(dto: ProfileResponseDto): Profile {
  return {
    id: dto.profile_id,
    telegramUserId: String(dto.telegram_user_id),
    firstName: dto.details.first_name?.trim() ?? '',
    lastName: dto.details.last_name?.trim() ?? '',
    telegramUsername: usernameFromUrl('telegram', dto.details.telegram_url),
    githubUsername: usernameFromUrl('github', dto.details.github_profile_url),
  }
}

export function profileFullName(profile: Pick<Profile, 'firstName' | 'lastName'>) {
  return [profile.firstName, profile.lastName].filter(Boolean).join(' ')
}

// Imported profiles can have no name: fall back to @telegram, then the GitHub username.
export function profileTitle(profile: Profile) {
  return (
    profileFullName(profile) ||
    (profile.telegramUsername ? `@${profile.telegramUsername}` : profile.githubUsername) ||
    'Участник сообщества'
  )
}

export function profileInitials(profile: Profile) {
  if (profile.firstName) {
    return `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase()
  }
  return profileTitle(profile).replace(/^@/, '').charAt(0).toUpperCase()
}

// Mini App deep link to a profile: startapp=profile_<id> (design/README.md → Telegram deep links).
export function profileDeepLink(id: number) {
  return `${telegramAppUrl}=profile_${id}`
}

export function telegramUrl(username: string) {
  return `https://t.me/${username}`
}

export function githubUrl(username: string) {
  return `https://github.com/${username}`
}
