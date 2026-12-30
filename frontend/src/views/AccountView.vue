<script setup>
import { reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import BaseField from '@/components/BaseField.vue'
import StatusMessage from '@/components/StatusMessage.vue'
import { useCrud } from '@/composables/useCrud'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const { t } = useI18n()
const { saving, formError, notice, save } = useCrud('users')
const form = reactive({ name: '', email: '', password: '' })

watch(
  () => auth.user,
  (user) => Object.assign(form, { name: user?.name ?? '', email: user?.email ?? '', password: '' }),
  { immediate: true },
)

async function submit() {
  const { name, email, password } = form

  if (
    await save(auth.user.id, { name, email, ...(password && { password }) }, t('account.saved'))
  ) {
    auth.user = { ...auth.user, name, email }
  }
}
</script>

<template>
  <h1 class="mb-6 text-2xl font-bold">{{ t('account.title') }}</h1>
  <div class="panel max-w-xl p-6">
    <StatusMessage v-if="notice">{{ notice }}</StatusMessage>
    <StatusMessage v-if="formError" type="error">{{ formError }}</StatusMessage>
    <form class="space-y-5" @submit.prevent="submit">
      <BaseField
        v-model="form.name"
        :label="t('common.name')"
        maxlength="191"
        autocomplete="name"
        required
      />
      <BaseField
        v-model="form.email"
        :label="t('auth.email')"
        type="email"
        maxlength="191"
        autocomplete="username"
        required
      />
      <BaseField
        v-model="form.password"
        :label="t('users.passwordOptional')"
        :hint="t('auth.passwordHint')"
        type="password"
        minlength="8"
        maxlength="72"
        autocomplete="new-password"
      />
      <button type="submit" class="btn btn-primary" :disabled="saving || !auth.user">
        {{ saving ? t('common.saving') : t('common.save') }}
      </button>
    </form>
  </div>
</template>
