<script setup>
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import BaseField from '@/components/BaseField.vue'
import StatusMessage from '@/components/StatusMessage.vue'
import { errorKey } from '@/services/api'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const { t, te } = useI18n()
const form = reactive({ name: '', email: '', password: '' })
const confirmation = ref('')
const mismatch = ref(false)
const error = ref('')
const busy = ref(false)

async function submit() {
  mismatch.value = form.password !== confirmation.value

  if (mismatch.value) {
    return
  }

  busy.value = true
  error.value = ''

  try {
    await auth.register({ ...form })
    await router.push({ name: 'library' })
  } catch (failure) {
    error.value = t(errorKey(failure, te))
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <h1 class="mb-6 text-2xl font-bold">{{ t('auth.createAccount') }}</h1>
  <StatusMessage v-if="error" type="error">{{ error }}</StatusMessage>

  <form class="space-y-5" @submit.prevent="submit">
    <BaseField
      v-model="form.name"
      :label="t('common.name')"
      autocomplete="name"
      maxlength="191"
      required
    />
    <BaseField
      v-model="form.email"
      :label="t('auth.email')"
      type="email"
      autocomplete="username"
      maxlength="191"
      required
    />
    <BaseField
      v-model="form.password"
      :label="t('auth.password')"
      :hint="t('auth.passwordHint')"
      type="password"
      autocomplete="new-password"
      minlength="8"
      maxlength="72"
      required
    />
    <BaseField
      v-model="confirmation"
      :label="t('auth.confirmPassword')"
      :error="mismatch ? t('auth.passwordMismatch') : ''"
      type="password"
      autocomplete="new-password"
      required
    />
    <button type="submit" class="btn btn-primary w-full" :disabled="busy">
      {{ busy ? t('auth.creating') : t('auth.createAccount') }}
    </button>
  </form>

  <p class="mt-6 text-sm text-zinc-300">
    {{ t('auth.hasAccount') }}
    <RouterLink :to="{ name: 'login' }" class="font-medium text-amber-400 underline">{{
      t('auth.signIn')
    }}</RouterLink>
  </p>
</template>
