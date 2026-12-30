<script setup>
import { useI18n } from 'vue-i18n'
import LocaleSwitcher from '@/components/LocaleSwitcher.vue'

const { t } = useI18n()
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center px-4 py-10">
    <p class="mb-6 text-2xl font-bold text-amber-400">{{ t('app') }}</p>
    <main class="panel w-full max-w-md p-6 sm:p-8">
      <slot />
    </main>
    <LocaleSwitcher class="mt-4" />
  </div>
</template>
