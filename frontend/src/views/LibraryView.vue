<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import BasePagination from '@/components/BasePagination.vue'
import ListState from '@/components/ListState.vue'
import VideoCard from '@/components/VideoCard.vue'
import { useCrud } from '@/composables/useCrud'

const PAGE_SIZE = 12
const SEARCH_DELAY = 300

const { t } = useI18n()
const { items: videos, total, loading, loadError, load } = useCrud('videos')
const { items: categories, load: loadCategories } = useCrud('categories')
const search = ref('')
const categoryId = ref('')
const page = ref(1)
let timer

const refresh = () =>
  load({
    search: search.value.trim() || undefined,
    categoryId: categoryId.value || undefined,
    page: page.value,
    pageSize: PAGE_SIZE,
  })

/** Changing a filter returns to the first page, without loading twice. */
function restart() {
  if (page.value === 1) {
    refresh()
  } else {
    page.value = 1
  }
}

watch(page, refresh)
watch(categoryId, restart)
watch(search, () => {
  clearTimeout(timer)
  timer = setTimeout(restart, SEARCH_DELAY)
})
onBeforeUnmount(() => clearTimeout(timer))

refresh()
loadCategories()
</script>

<template>
  <h1 class="mb-6 text-2xl font-bold">{{ t('library.title') }}</h1>

  <div class="mb-6 grid gap-4 sm:grid-cols-[1fr_16rem]">
    <div>
      <label class="label" for="search">{{ t('library.search') }}</label>
      <input id="search" v-model="search" class="input" type="search" maxlength="191" />
    </div>
    <div>
      <label class="label" for="category">{{ t('library.category') }}</label>
      <select id="category" v-model="categoryId" class="input">
        <option value="">{{ t('library.allCategories') }}</option>
        <option v-for="category in categories" :key="category.id" :value="category.id">
          {{ category.name }}
        </option>
      </select>
    </div>
  </div>

  <p class="mb-4 text-sm text-zinc-400" role="status">
    {{ loading || loadError ? '' : t('library.results', total) }}
  </p>

  <ListState
    :loading="loading"
    :error="loadError"
    :empty="videos.length === 0"
    :empty-title="t('library.empty')"
    :empty-hint="t('library.emptyHint')"
    @retry="refresh"
  >
    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <VideoCard v-for="video in videos" :key="video.id" :video="video" />
    </div>
    <BasePagination v-model:page="page" :total="total" :page-size="PAGE_SIZE" />
  </ListState>
</template>
