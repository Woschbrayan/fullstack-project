import axios from 'axios'

const TOKEN_KEY = 'token'
let handleUnauthenticated = () => {}

export const token = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (value) => localStorage.setItem(TOKEN_KEY, value),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export function onUnauthenticated(callback) {
  handleUnauthenticated = callback
}

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 15000 })

api.interceptors.request.use((config) => {
  if (token.get()) {
    config.headers.Authorization = `Bearer ${token.get()}`
  }

  return config
})

api.interceptors.response.use(undefined, (error) => {
  if (error.response?.data?.code === 'UNAUTHENTICATED') {
    handleUnauthenticated()
  }

  return Promise.reject(error)
})

/** Translation key for a failed request. */
export function errorKey(error, exists = () => true) {
  const code = error.response ? error.response.data?.code : 'NETWORK'
  const key = `errors.${code}`

  return code && exists(key) ? key : 'errors.UNKNOWN'
}

export default api
