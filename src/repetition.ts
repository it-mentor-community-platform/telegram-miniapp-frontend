import type { CategoryResponseDto, Estimation, QuestionResponseDto, ReviewQuality } from './api/dto/interval-repetition'
import type { StatItem } from './mocks/home'

// Product mapping: the first two choices fail SM-2 (<3), the other two succeed.
export const REVIEW_RATINGS: { label: string; quality: ReviewQuality; estimation: Estimation }[] = [
  { label: 'Не помню', quality: 0, estimation: 'DONT_REMEMBER' },
  { label: 'Отрывочно', quality: 2, estimation: 'FRAGMENTARY' },
  { label: 'С пробелами', quality: 3, estimation: 'WITH_GAPS' },
  { label: 'Отлично', quality: 5, estimation: 'EXCELLENT' },
]

export function getHandbookUrl(value: string | null | undefined) {
  const url = value?.trim()
  if (!url) return undefined
  try {
    const { protocol } = new URL(url)
    return protocol === 'https:' || protocol === 'http:' ? url : undefined
  } catch {
    return undefined
  }
}

const dayForms = new Intl.PluralRules('ru')

export function formatReviewInterval(days: number | undefined) {
  if (days === undefined || !Number.isSafeInteger(days) || days < 1) return undefined
  if (days === 1) return 'завтра'
  const form = dayForms.select(days)
  return `через ${days} ${form === 'one' ? 'день' : form === 'few' ? 'дня' : 'дней'}`
}

type QuestionStatus = {
  label: string
  tone: 'fresh' | 'due' | 'learned' | 'neutral'
}

export function getQuestionStatus(
  { state, next_review: days }: QuestionResponseDto,
  selected: boolean | undefined,
): QuestionStatus {
  if (selected === false) return { label: 'Ответ доступен', tone: 'neutral' }
  if (selected && state === 'NEW') return { label: 'Новый', tone: 'fresh' }
  if (selected && (state === 'LEARNING' || state === 'LEARNED')) {
    // A learned question can still be due today.
    if (days === 0) return { label: 'К повторению сегодня', tone: 'due' }
    if (state === 'LEARNED') return { label: 'Выучен', tone: 'learned' }
    const interval = formatReviewInterval(days)
    if (interval) return { label: `Повтор ${interval}`, tone: 'neutral' }
  }
  return { label: 'Статус недоступен', tone: 'neutral' }
}

type TopicCounts = Pick<CategoryResponseDto,
  'all_questions' | 'new_questions' | 'learned_questions' | 'questions_ready_to_repeat'>

export function getTopicProgress(topic: TopicCounts) {
  const { all_questions: total, new_questions: fresh, learned_questions: learned } = topic
  // Older deployments omit learned_questions. Do not count every reviewed question as in progress.
  if (learned == null) return undefined
  return {
    total, fresh, learned,
    inProgress: total - fresh - learned,
    learnedPercent: total ? Math.round(learned / total * 100) : 0,
  }
}

export type TopicProgress = NonNullable<ReturnType<typeof getTopicProgress>>

// Due questions can be learned or in progress. Count them only for the review queue.
export function getRepetitionStats(topics: readonly TopicCounts[]) {
  let due = 0, fresh = 0, total = 0
  for (const topic of topics) {
    due += topic.questions_ready_to_repeat
    fresh += topic.new_questions
    total += topic.all_questions
  }
  const items: StatItem[] = [
    { value: due, label: 'к повторению', tone: 'warn' },
    { value: fresh, label: 'новых', tone: 'info' },
    { value: total, label: 'всего', tone: 'plain' },
  ]
  return { items, available: due + fresh }
}
