import { createRouter, createWebHistory } from 'vue-router'
import { token } from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import LibraryView from '@/views/LibraryView.vue'

export const routes = [
  { path: '/', redirect: { name: 'library' } },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { guest: true, title: 'auth.signIn' },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { guest: true, title: 'auth.createAccount' },
  },
  { path: '/dashboard', name: 'library', component: LibraryView, meta: { title: 'library.title' } },
  {
    path: '/videos',
    name: 'videos',
    component: () => import('@/views/VideosView.vue'),
    meta: { title: 'videos.title' },
  },
  {
    path: '/categories',
    name: 'categories',
    component: () => import('@/views/CategoriesView.vue'),
    meta: { title: 'categories.title' },
  },
  {
    path: '/users',
    name: 'users',
    component: () => import('@/views/UsersView.vue'),
    meta: { admin: true, title: 'users.title' },
  },
  {
    path: '/account',
    name: 'account',
    component: () => import('@/views/AccountView.vue'),
    meta: { title: 'account.title' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { public: true, title: 'notFound.title' },
  },
]

export async function guard(to) {
  const auth = useAuthStore()

  try {
    await auth.restore()
  } catch {
    // An expired token was already cleared; other failures appear in the page.
  }

  if (to.meta.guest) {
    return token.get() ? { name: 'library' } : true
  }

  if (!to.meta.public && !token.get()) {
    return { name: 'login', query: to.name === 'library' ? {} : { redirect: to.fullPath } }
  }

  return !to.meta.admin || auth.isAdmin ? true : { name: 'library' }
}

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach(guard)

export default router
