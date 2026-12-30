<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  total: { type: Number, required: true },
  pageSize: { type: Number, required: true },
})
const page = defineModel('page', { type: Number, required: true })
const { t } = useI18n()
const pages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))
</script>

<template>
  <nav v-if="pages > 1" class="mt-8 flex items-center justify-center gap-4">
    <button type="button" class="btn btn-secondary" :disabled="page <= 1" @click="page -= 1">
      {{ t('common.previous') }}
    </button>
    <span class="text-sm text-zinc-300">{{ t('common.page', { page, total: pages }) }}</span>
    <button type="button" class="btn btn-secondary" :disabled="page >= pages" @click="page += 1">
      {{ t('common.next') }}
    </button>
  </nav>
</template>
