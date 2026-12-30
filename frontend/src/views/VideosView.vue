<script setup>
import { useId } from 'vue'
import { useI18n } from 'vue-i18n'
import BaseField from '@/components/BaseField.vue'
import ManagedList from '@/components/ManagedList.vue'
import { useCrud } from '@/composables/useCrud'

const { t } = useI18n()
const { items: categories, loading, load } = useCrud('categories')
const categoryField = useId()

const toForm = (video) => ({
  title: video?.title ?? '',
  description: video?.description ?? '',
  url: video?.url ?? '',
  categoryId: video?.categoryId ?? '',
})

load()
</script>

<template>
  <ManagedList resource="videos" texts="videos" label-key="title" :to-form="toForm">
    <template #details="{ item }">
      <p class="text-sm text-zinc-400">{{ item.category.name }}</p>
    </template>
    <template #form="{ form }">
      <BaseField v-model="form.title" :label="t('videos.fieldTitle')" maxlength="191" required />
      <BaseField
        v-model="form.description"
        :label="t('videos.description')"
        maxlength="191"
        required
      />
      <BaseField
        v-model="form.url"
        :label="t('videos.url')"
        :hint="t('videos.urlHint')"
        type="url"
        pattern="https?://.+"
        maxlength="191"
        required
      />
      <div>
        <label class="label" :for="categoryField">{{ t('videos.category') }}</label>
        <select :id="categoryField" v-model="form.categoryId" class="input" required>
          <option value="" disabled>{{ t('videos.choose') }}</option>
          <option v-for="category in categories" :key="category.id" :value="category.id">
            {{ category.name }}
          </option>
        </select>
        <p v-if="!loading && categories.length === 0" class="mt-1 text-sm text-amber-300">
          {{ t('videos.needCategory') }}
        </p>
      </div>
    </template>
  </ManagedList>
</template>
