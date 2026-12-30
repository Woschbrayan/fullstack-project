<script setup>
import { PencilSquareIcon, PlusIcon, TrashIcon } from '@heroicons/vue/24/outline'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import BaseDialog from './BaseDialog.vue'
import ConfirmDelete from './ConfirmDelete.vue'
import ListState from './ListState.vue'
import StatusMessage from './StatusMessage.vue'
import { useCrud } from '@/composables/useCrud'

/** Page that lists one API resource and creates, edits and deletes its items. */
const props = defineProps({
  resource: { type: String, required: true },
  /** Translation group with title, new, edit, empty, emptyHint, saved and deleted. */
  texts: { type: String, required: true },
  labelKey: { type: String, default: 'name' },
  toForm: { type: Function, required: true },
  toPayload: { type: Function, default: (form) => form },
  canDelete: { type: Function, default: () => true },
})
const emit = defineEmits(['changed'])
const { t } = useI18n()
const { items, loading, saving, loadError, formError, notice, load, save, remove } = useCrud(
  props.resource,
)
const editing = ref(null)
const form = ref({})
const deleting = ref(null)

function openForm(item) {
  formError.value = ''
  editing.value = item ?? {}
  form.value = props.toForm(item)
}

function askDelete(item) {
  formError.value = ''
  deleting.value = item
}

async function submit() {
  if (
    await save(
      editing.value.id,
      props.toPayload(form.value, editing.value),
      t(`${props.texts}.saved`),
    )
  ) {
    editing.value = null
    emit('changed')
    await load()
  }
}

async function confirmDelete() {
  if (await remove(deleting.value.id, t(`${props.texts}.deleted`))) {
    deleting.value = null
    emit('changed')
    await load()
  }
}

load()
</script>

<template>
  <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
    <h1 class="text-2xl font-bold">{{ t(`${texts}.title`) }}</h1>
    <button type="button" class="btn btn-primary" @click="openForm()">
      <PlusIcon class="h-5 w-5" aria-hidden="true" /> {{ t(`${texts}.new`) }}
    </button>
  </div>

  <StatusMessage v-if="notice">{{ notice }}</StatusMessage>

  <ListState
    :loading="loading"
    :error="loadError"
    :empty="items.length === 0"
    :empty-title="t(`${texts}.empty`)"
    :empty-hint="t(`${texts}.emptyHint`)"
    @retry="load()"
  >
    <ul class="panel divide-y divide-zinc-800">
      <li
        v-for="item in items"
        :key="item.id"
        class="flex items-center justify-between gap-4 py-3 pl-4 pr-2 sm:pl-6"
      >
        <div class="min-w-0">
          <p class="break-words font-medium">{{ item[labelKey] }}</p>
          <slot name="details" :item="item" />
        </div>
        <div class="flex shrink-0">
          <button
            type="button"
            class="btn-icon"
            :aria-label="t('common.edit', { name: item[labelKey] })"
            @click="openForm(item)"
          >
            <PencilSquareIcon class="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            v-if="canDelete(item)"
            type="button"
            class="btn-icon hover:text-red-400"
            :aria-label="t('common.delete', { name: item[labelKey] })"
            @click="askDelete(item)"
          >
            <TrashIcon class="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </li>
    </ul>
  </ListState>

  <BaseDialog
    v-if="editing"
    :title="t(`${texts}.${editing.id ? 'edit' : 'new'}`)"
    @close="editing = null"
  >
    <StatusMessage v-if="formError" type="error">{{ formError }}</StatusMessage>
    <form class="space-y-5" @submit.prevent="submit">
      <slot name="form" :form="form" :is-new="!editing.id" />
      <div class="flex justify-end gap-3">
        <button type="button" class="btn btn-secondary" @click="editing = null">
          {{ t('common.cancel') }}
        </button>
        <button type="submit" class="btn btn-primary" :disabled="saving">
          {{ saving ? t('common.saving') : t('common.save') }}
        </button>
      </div>
    </form>
  </BaseDialog>

  <ConfirmDelete
    v-if="deleting"
    :name="deleting[labelKey]"
    :busy="saving"
    :error="formError"
    @confirm="confirmDelete"
    @close="deleting = null"
  />
</template>
