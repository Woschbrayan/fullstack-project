<script setup>
import { onMounted, useId, useTemplateRef } from 'vue'

defineProps({ title: { type: String, required: true } })
const emit = defineEmits(['close'])
const dialog = useTemplateRef('dialog')
const id = useId()

onMounted(() => dialog.value.showModal())
</script>

<template>
  <dialog
    ref="dialog"
    class="w-[calc(100%-2rem)] max-w-lg rounded-lg border border-zinc-700 bg-zinc-900 p-6 text-zinc-100 backdrop:bg-black/70"
    :aria-labelledby="id"
    @close="emit('close')"
  >
    <h2 :id="id" class="mb-5 break-words text-lg font-semibold">{{ title }}</h2>
    <slot />
  </dialog>
</template>
