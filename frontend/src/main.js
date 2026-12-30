import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import './assets/main.css'
import { i18n } from './i18n'
import router from './router'
import { onUnauthenticated } from './services/api'
import { useAuthStore } from './stores/auth'

const app = createApp(App)

app.use(createPinia())
app.use(i18n)

onUnauthenticated(() => {
  useAuthStore().clear()
  router.push({ name: 'login', query: { expired: '1' } })
})

app.use(router)
app.mount('#app')
