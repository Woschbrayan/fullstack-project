<script setup>
defineProps({ type: { type: String, default: 'success' } })
</script>

<template>
  <p
    class="mb-5 rounded-md border px-4 py-3 text-sm"
    :class="
      type === 'error'
        ? 'border-red-800 bg-red-950 text-red-200'
        : 'border-emerald-800 bg-emerald-950 text-emerald-200'
    "
    :role="type === 'error' ? 'alert' : 'status'"
  >
    <slot />
  </p>
</template>
