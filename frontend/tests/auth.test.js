import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { guard } from '@/router'
import api, { errorKey, token } from '@/services/api'
import { useAuthStore } from '@/stores/auth'

const admin = { id: 1, name: 'Ana', email: 'ana@example.com', role: 'ADMIN' }
const visit = (name, meta = {}) => guard({ name, meta, fullPath: `/${name}` })

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

describe('auth store', () => {
  it('keeps the session after login and removes it on logout', async () => {
    vi.spyOn(api, 'post').mockResolvedValue({ data: { token: 'abc', user: admin } })
    const auth = useAuthStore()

    await auth.login('ana@example.com', 'secret')
    expect(token.get()).toBe('abc')
    expect(auth.isAdmin).toBe(true)

    auth.clear()
    expect(token.get()).toBeNull()
    expect(auth.user).toBeNull()
  })

  it('restores the user only once for simultaneous calls', async () => {
    token.set('abc')
    const get = vi.spyOn(api, 'get').mockResolvedValue({ data: admin })
    const auth = useAuthStore()

    await Promise.all([auth.restore(), auth.restore()])

    expect(get).toHaveBeenCalledTimes(1)
    expect(auth.user).toEqual(admin)
  })
})

describe('route guard', () => {
  it('sends visitors to login and remembers the page', async () => {
    expect(await visit('videos')).toEqual({ name: 'login', query: { redirect: '/videos' } })
    expect(await visit('login', { guest: true })).toBe(true)
  })

  it('keeps signed-in users out of the login page', async () => {
    token.set('abc')
    useAuthStore().user = admin
    expect(await visit('login', { guest: true })).toEqual({ name: 'library' })
  })

  it('only lets administrators open the users page', async () => {
    token.set('abc')
    const auth = useAuthStore()

    auth.user = { ...admin, role: 'USER' }
    expect(await visit('users', { admin: true })).toEqual({ name: 'library' })

    auth.user = admin
    expect(await visit('users', { admin: true })).toBe(true)
  })
})

describe('errorKey', () => {
  it('maps API codes, network failures and unknown answers', () => {
    const exists = (key) => key === 'errors.IN_USE' || key === 'errors.NETWORK'

    expect(errorKey({ response: { data: { code: 'IN_USE' } } }, exists)).toBe('errors.IN_USE')
    expect(errorKey({}, exists)).toBe('errors.NETWORK')
    expect(errorKey({ response: { data: '<html>' } }, exists)).toBe('errors.UNKNOWN')
  })
})
