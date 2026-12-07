import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useUserStore } from './stores/user'
import { applySettings } from './config/site'
import { settingsService } from './services/settings.service'
import '@/styles/global.scss'
import { initPixel } from './utils/metaPixel'

initPixel()

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

const userStore = useUserStore(pinia)

// httpBase emite este evento al recibir un 401: la sesión caducó.
window.addEventListener('auth:token-expired', () => {
  userStore.clear()
  if (router.currentRoute.value.meta.requiresAuth) {
    router.replace({ name: 'Login', query: { next: router.currentRoute.value.fullPath } })
  }
})

// Si falla se quedan los números de site.ts: la web no se rompe por esto.
settingsService.load().then(applySettings).catch(() => {})

app.mount('#app')
