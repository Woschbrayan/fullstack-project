<script setup>
import { useI18n } from 'vue-i18n'
import BaseField from '@/components/BaseField.vue'
import ManagedList from '@/components/ManagedList.vue'

const { t } = useI18n()
const toForm = (category) => ({ name: category?.name ?? '' })
</script>

<template>
  <ManagedList resource="categories" texts="categories" :to-form="toForm">
    <template #form="{ form }">
      <BaseField v-model="form.name" :label="t('common.name')" maxlength="191" required />
    </template>
  </ManagedList>
</template>
