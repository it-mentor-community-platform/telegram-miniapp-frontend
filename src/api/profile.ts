import { client } from './client'
import type { ProfileResponseDto, UpdateProfileRequestDto } from './dto/profile'

// The current user's profile. Rejects with NotFoundError when it isn't created yet (profile-service
// creates it asynchronously after the first login).
export async function getMyProfile(): Promise<ProfileResponseDto> {
  const response = await client.get<ProfileResponseDto>('/api/profile/profile')
  return response.data
}

// Another member's profile by profile id (not Telegram user id). Rejects with NotFoundError when
// there is no such profile.
export async function getProfile(id: number): Promise<ProfileResponseDto> {
  const response = await client.get<ProfileResponseDto>(`/api/profile/profile/${id}`)
  return response.data
}

// Changes the given fields of the current user's profile; resolves with its full new state.
// Rejects with BadRequestError on validation errors and ConflictError when the GitHub account is
// linked to another profile.
export async function updateMyProfile(request: UpdateProfileRequestDto): Promise<ProfileResponseDto> {
  const response = await client.patch<ProfileResponseDto>('/api/profile/profile', request)
  return response.data
}
