// Per-question progress and review dates are not exposed by the service yet.
export function getQuestionStatus(): string {
  return 'Статус недоступен'
}

export function getReviewPlaceholders() {
  return {
    interval: 'Интервал рассчитает сервис',
    streak: 'Данные о серии повторений пока недоступны',
    forecast: 'Прогноз следующего повторения пока недоступен',
  }
}
