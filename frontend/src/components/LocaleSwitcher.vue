<script setup>
import { useI18n } from 'vue-i18n'
import { setLocale } from '@/i18n'

const { locale, t } = useI18n()
const options = [
  { code: 'pt-BR', short: 'PT', name: 'Português' },
  { code: 'en', short: 'EN', name: 'English' },
]
</script>

<template>
  <div class="flex gap-1" role="group" :aria-label="t('nav.language')">
    <button
      v-for="option in options"
      :key="option.code"
      type="button"
      class="min-h-11 min-w-11 rounded-md text-sm font-semibold transition-colors"
      :class="locale === option.code ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'"
      :aria-label="option.name"
      :aria-pressed="locale === option.code"
      :lang="option.code"
      @click="setLocale(option.code)"
    >
      {{ option.short }}
    </button>
  </div>
</template>
