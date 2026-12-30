<script setup>
import { useI18n } from 'vue-i18n'
import BaseDialog from './BaseDialog.vue'
import StatusMessage from './StatusMessage.vue'

defineProps({
  name: { type: String, required: true },
  busy: { type: Boolean, default: false },
  error: { type: String, default: '' },
})
const emit = defineEmits(['confirm', 'close'])
const { t } = useI18n()
</script>

<template>
  <BaseDialog :title="t('confirm.title', { name })" @close="emit('close')">
    <StatusMessage v-if="error" type="error">{{ error }}</StatusMessage>
    <p class="text-sm text-zinc-300">{{ t('confirm.text') }}</p>
    <div class="mt-6 flex justify-end gap-3">
      <button type="button" class="btn btn-secondary" @click="emit('close')">
        {{ t('common.cancel') }}
      </button>
      <button type="button" class="btn btn-danger" :disabled="busy" @click="emit('confirm')">
        {{ t('common.deleteAction') }}
      </button>
    </div>
  </BaseDialog>
</template>
