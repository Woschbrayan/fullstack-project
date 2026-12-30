import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import api, { token } from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isAdmin = computed(() => user.value?.role === 'ADMIN')
  let restoring = null

  async function login(email, password) {
    const { data } = await api.post('/login', { email, password })
    token.set(data.token)
    user.value = data.user
  }

  async function register(account) {
    await api.post('/users', account)
    await login(account.email, account.password)
  }

  /** Loads the user of a saved token once, for example after a page reload. */
  async function restore() {
    if (user.value || !token.get()) {
      return
    }

    restoring ??= api
      .get('/me')
      .then(({ data }) => {
        user.value = data
      })
      .finally(() => {
        restoring = null
      })

    await restoring
  }

  function clear() {
    token.clear()
    user.value = null
  }

  return { user, isAdmin, login, register, restore, clear }
})
