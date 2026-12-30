<script setup>
import { useI18n } from 'vue-i18n'

/** Shows loading, failure or empty feedback, and the list otherwise. */
defineProps({
  loading: { type: Boolean, required: true },
  error: { type: String, default: '' },
  empty: { type: Boolean, required: true },
  emptyTitle: { type: String, required: true },
  emptyHint: { type: String, default: '' },
})
const emit = defineEmits(['retry'])
const { t } = useI18n()
</script>

<template>
  <div v-if="error" class="panel px-6 py-14 text-center" role="alert">
    <p>{{ error }}</p>
    <button type="button" class="btn btn-secondary mt-4" @click="emit('retry')">
      {{ t('common.retry') }}
    </button>
  </div>
  <p v-else-if="loading && empty" class="py-14 text-center text-zinc-400" role="status">
    {{ t('common.loading') }}
  </p>
  <div v-else-if="empty" class="panel px-6 py-14 text-center">
    <p class="font-semibold">{{ emptyTitle }}</p>
    <p class="mt-1 text-sm text-zinc-400">{{ emptyHint }}</p>
  </div>
  <div v-else :aria-busy="loading">
    <slot />
  </div>
</template>
