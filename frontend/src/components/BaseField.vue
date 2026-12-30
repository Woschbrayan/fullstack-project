<script setup>
import { useId } from 'vue'

defineOptions({ inheritAttrs: false })
defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
})

const model = defineModel({ type: String, default: '' })
const id = useId()
</script>

<template>
  <div>
    <label class="label" :for="id">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      class="input"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error || hint ? `${id}-help` : undefined"
      v-bind="$attrs"
    />
    <p
      v-if="error || hint"
      :id="`${id}-help`"
      class="mt-1 text-sm"
      :class="error ? 'text-red-400' : 'text-zinc-400'"
    >
      {{ error || hint }}
    </p>
  </div>
</template>
