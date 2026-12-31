// Backend API: DTO types, fetch functions and the errors they reject with.
export { setAccessTokenProvider, setUnauthorizedHandler } from './client'
export { authenticateByDummy, authenticateByTelegram, parseAccessToken, type AccessToken } from './auth'
export {
  createProject,
  getMyProject,
  getMyProjectImplementations,
  getMyProjectsSummary,
  getUserProjectsSummary,
  updateMyProject,
} from './projects'
export { autotestsAvailable, getTestRun, listTestRuns, startTestRun } from './autotests'
export type {
  CreateTestRunRequestDto,
  TestResultDto,
  TestResultStatusDto,
  TestRunDto,
  TestRunFiltersDto,
  TestRunProjectNameDto,
  TestRunStatusDto,
} from './dto/autotests'
export { getMyProfile, getProfile, updateMyProfile } from './profile'
export type { ProfileDetailsDto, ProfileResponseDto, UpdateProfileRequestDto } from './dto/profile'
export {
  getSpecializations,
  getSelectedCategories,
  saveSelectedCategories,
  deleteSelectedCategory,
  getCategoryWithQuestions,
  resetCategoryProgress,
  getNextQuestionFromSelectedCategories,
  getNextQuestionFromCategory,
  submitReviewAttempt,
} from './interval-repetition'
export type {
  CategoryResponseDto,
  SpecializationResponseDto,
  SelectedCategoryResponseDto,
  SelectedCategoriesRequestDto,
  SavedSelectedCategoryResponseDto,
  QuestionState,
  QuestionResponseDto,
  CategoryWithQuestionsResponseDto,
  Estimation,
  ReviewIntervals,
  NextQuestionResponseDto,
  ReviewQuality,
  ReviewAttemptDto,
} from './dto/interval-repetition'
export type { DummyAuthRequestDto, DummyAuthUserLookupDto } from './dto/auth'
export type {
  CreateProjectRequestDto,
  ProjectResponseDto,
  ProjectsSummaryDto,
  RoadmapProjectDto,
  UpdateProjectRequestDto,
} from './dto/project'
export type { AccessTokenClaimsDto } from './dto/token'
export type { ErrorResponseDto } from './dto/error'
export {
  ApiError,
  BadRequestError,
  ConflictError,
  ForbiddenError,
  HttpError,
  InvalidTokenError,
  NetworkError,
  NotFoundError,
  ServerError,
  UnauthorizedError,
} from './errors'
