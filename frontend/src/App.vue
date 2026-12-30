<script setup>
import { computed, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'

const route = useRoute()
const { t } = useI18n()
const layout = computed(() => (route.meta.guest || route.meta.public ? AuthLayout : AppLayout))

watchEffect(() => {
  document.title = route.meta.title ? `${t(route.meta.title)} · ${t('app')}` : t('app')
})
</script>

<template>
  <component :is="layout" v-if="route.name">
    <RouterView />
  </component>
</template>
