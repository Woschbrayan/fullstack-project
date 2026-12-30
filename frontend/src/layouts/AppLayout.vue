<script setup>
import { Bars3Icon, XMarkIcon } from '@heroicons/vue/24/outline'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import LocaleSwitcher from '@/components/LocaleSwitcher.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const open = ref(false)

const links = computed(() => [
  { name: 'library', label: t('nav.library') },
  { name: 'videos', label: t('nav.videos') },
  { name: 'categories', label: t('nav.categories') },
  ...(auth.isAdmin ? [{ name: 'users', label: t('nav.users') }] : []),
  { name: 'account', label: t('nav.account') },
])

watch(
  () => route.fullPath,
  () => (open.value = false),
)

function logout() {
  auth.clear()
  router.push({ name: 'login' })
}
</script>

<template>
  <a
    href="#content"
    class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-zinc-900 focus:p-3"
    >{{ t('skip') }}</a
  >

  <header class="border-b border-zinc-800" @keydown.esc="open = false">
    <div
      class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 px-4 py-2 sm:px-6"
    >
      <RouterLink :to="{ name: 'library' }" class="text-lg font-bold text-amber-400">{{
        t('app')
      }}</RouterLink>

      <button
        type="button"
        class="btn-icon lg:hidden"
        :aria-expanded="open"
        aria-controls="menu"
        @click="open = !open"
      >
        <component :is="open ? XMarkIcon : Bars3Icon" class="h-6 w-6" aria-hidden="true" />
        <span class="sr-only">{{ t('nav.menu') }}</span>
      </button>

      <div
        id="menu"
        class="w-full flex-col gap-1 pb-3 lg:flex lg:w-auto lg:flex-1 lg:flex-row lg:items-center lg:pb-0"
        :class="open ? 'flex' : 'hidden'"
      >
        <nav class="flex flex-col gap-1 lg:flex-1 lg:flex-row" :aria-label="t('nav.menu')">
          <RouterLink
            v-for="link in links"
            :key="link.name"
            :to="{ name: link.name }"
            class="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-zinc-300 transition-colors hover:text-white"
            active-class="!text-white bg-zinc-800"
          >
            {{ link.label }}
          </RouterLink>
        </nav>
        <LocaleSwitcher />
        <button type="button" class="btn btn-secondary" @click="logout">
          {{ t('nav.logout') }}
        </button>
      </div>
    </div>
  </header>

  <main id="content" class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
    <slot />
  </main>
</template>
