import type { Router } from 'vue-router'
import { parentLocation } from './composables/useBreadcrumbs'

// telegram-web-app.js defines WebApp in any browser; outside Telegram its platform is 'unknown'.
const telegram =
  window.Telegram?.WebApp.platform !== 'unknown' ? window.Telegram?.WebApp : undefined

export const isTelegram = Boolean(telegram)

// Empty outside Telegram: the app can't authenticate there and shows the auth error screen.
export const initData = telegram?.initData ?? ''

export const telegramUser = telegram?.initDataUnsafe.user

// The `startapp` code of the deep link that opened the Mini App, if any.
export const startParam = telegram?.initDataUnsafe.start_param ?? ''

// The bot's main Mini App, for "Открыть в Telegram" links outside Telegram.
export const telegramAppUrl = `https://t.me/${import.meta.env.VITE_TELEGRAM_BOT_USERNAME}?startapp`

export function initTelegram() {
  if (telegram) {
    applyColorScheme(telegram.colorScheme === 'dark')
    telegram.onEvent?.('themeChanged', () => applyColorScheme(telegram.colorScheme === 'dark'))
    telegram.ready()
    telegram.expand?.()
    return
  }

  const media = window.matchMedia('(prefers-color-scheme: dark)')
  applyColorScheme(media.matches)
  media.addEventListener('change', (event) => applyColorScheme(event.matches))
}

// Opens Telegram's "share to chat" picker with the given link (in Telegram only).
export function shareToTelegram(url: string) {
  telegram?.openTelegramLink?.(`https://t.me/share/url?url=${encodeURIComponent(url)}`)
}

export function closeApp() {
  telegram?.close()
}

// Telegram's BackButton replaces in-app back navigation: hidden on home, elsewhere it leads to the
// breadcrumb parent rather than browser history, so deep-linked screens still have somewhere to go.
export function bindBackButton(router: Router) {
  const backButton = telegram?.BackButton
  if (!backButton) {
    return
  }

  backButton.onClick(() => router.push(parentLocation(router.currentRoute.value)))
  router.afterEach((to) => {
    if (to.name === 'home') {
      backButton.hide()
    } else {
      backButton.show()
    }
  })
}

function applyColorScheme(dark: boolean) {
  document.documentElement.classList.toggle('app-dark', dark)
}
