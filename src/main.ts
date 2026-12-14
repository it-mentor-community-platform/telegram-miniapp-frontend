import { createApp } from 'vue'
import PrimeVue from 'primevue/config'
import 'primeicons/primeicons.css'

import App from './App.vue'
import { router } from './router'
import { authenticate } from './session'
import { deepLinkLocation } from './deepLinks'
import { bindBackButton, initTelegram, startParam } from './telegram'
import { AppPreset } from './theme'
import './styles.css'

initTelegram()
// Not awaited: the app shell shows a spinner, then the routes or an auth error screen.
authenticate()

const app = createApp(App)

app.use(PrimeVue, {
  theme: {
    preset: AppPreset,
    options: {
      darkModeSelector: '.app-dark',
      // Tailwind utilities sit in a later layer, so they override component styles.
      cssLayer: { name: 'primevue', order: 'theme, base, primevue' },
    },
  },
})
app.use(router)
bindBackButton(router)

// A deep link opens its screen in place of home. Only when the app starts at home: reloading the Mini
// App on another screen keeps the same launch parameters and must stay where it is.
const deepLink = deepLinkLocation(startParam)
if (deepLink && window.location.pathname === '/') {
  router.replace(deepLink)
}

app.mount('#app')
