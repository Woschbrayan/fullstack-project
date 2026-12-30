<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <h1 class="mb-6 text-2xl font-bold">{{ t('notFound.title') }}</h1>
  <RouterLink :to="{ name: 'library' }" class="btn btn-primary">{{
    t('notFound.back')
  }}</RouterLink>
</template>
