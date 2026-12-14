// Profile details (`ProfileDetailsResponseDto`). Any of them can be absent: imported profiles may have
// no name, and users without a Telegram username have no telegram_url.
export type ProfileDetailsDto = {
  first_name?: string
  last_name?: string
  // https://t.me/<username>
  telegram_url?: string
  // https://github.com/<username>
  github_profile_url?: string
}

// Body of GET /api/profile/profile, GET /api/profile/profile/{id} and PATCH /api/profile/profile
// (`ProfileWithAchievementsResponseDto`). Achievements are not shown yet, so they are left untyped.
export type ProfileResponseDto = {
  profile_id: number
  telegram_user_id: number
  details: ProfileDetailsDto
  achievements?: unknown[]
}

// Body of PATCH /api/profile/profile: a flat object with only the fields to change (the spec's
// nested `details` is wrong, the backend reads the top level). An empty last_name clears it.
export type UpdateProfileRequestDto = Partial<Pick<ProfileDetailsDto, 'first_name' | 'last_name' | 'github_profile_url'>>
