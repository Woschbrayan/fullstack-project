<script setup>
import { ArrowTopRightOnSquareIcon, PlayIcon } from '@heroicons/vue/24/solid'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { youtubeId } from '@/lib/youtube'

const props = defineProps({ video: { type: Object, required: true } })
const { t } = useI18n()
const playing = ref(false)
const id = computed(() => youtubeId(props.video.url))
const isWebLink = computed(() => /^https?:\/\//.test(props.video.url))
</script>

<template>
  <article class="panel flex flex-col overflow-hidden">
    <div class="relative aspect-video bg-zinc-800">
      <!-- The player only loads on demand: ten embedded players are slow and track visitors. -->
      <iframe
        v-if="playing && id"
        class="h-full w-full"
        :src="`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`"
        :title="video.title"
        allow="autoplay; encrypted-media; picture-in-picture"
        allowfullscreen
      />
      <button
        v-else-if="id"
        type="button"
        class="group h-full w-full"
        :aria-label="t('library.play', { title: video.title })"
        @click="playing = true"
      >
        <img
          class="h-full w-full object-cover"
          :src="`https://i.ytimg.com/vi/${id}/hqdefault.jpg`"
          alt=""
          loading="lazy"
        />
        <span
          class="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/40"
        >
          <span
            class="flex h-14 w-14 items-center justify-center rounded-full bg-amber-400 text-zinc-950"
            ><PlayIcon class="h-7 w-7" aria-hidden="true"
          /></span>
        </span>
      </button>
      <a
        v-else-if="isWebLink"
        class="flex h-full w-full items-center justify-center text-zinc-300 hover:text-white"
        :href="video.url"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="t('library.open', { title: video.title })"
      >
        <ArrowTopRightOnSquareIcon class="h-10 w-10" aria-hidden="true" />
      </a>
    </div>
    <div class="flex flex-1 flex-col p-4">
      <h2 class="break-words font-semibold">{{ video.title }}</h2>
      <p class="mt-1 flex-1 break-words text-sm text-zinc-300">{{ video.description }}</p>
      <p class="mt-3 text-sm text-amber-400">{{ video.category.name }}</p>
    </div>
  </article>
</template>
