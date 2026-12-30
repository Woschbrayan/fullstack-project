<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import BaseField from '@/components/BaseField.vue'
import StatusMessage from '@/components/StatusMessage.vue'
import { errorKey } from '@/services/api'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const { t, te } = useI18n()
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

/** Only paths of this application, never another site. */
function destination() {
  const { redirect } = route.query
  return typeof redirect === 'string' && /^\/(?![/\\])/.test(redirect)
    ? redirect
    : { name: 'library' }
}

async function submit() {
  busy.value = true
  error.value = ''

  try {
    await auth.login(email.value, password.value)
    await router.push(destination())
  } catch (failure) {
    error.value = t(errorKey(failure, te))
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <h1 class="mb-6 text-2xl font-bold">{{ t('auth.signIn') }}</h1>
  <StatusMessage v-if="error || route.query.expired" type="error">{{
    error || t('auth.expired')
  }}</StatusMessage>

  <form class="space-y-5" @submit.prevent="submit">
    <BaseField
      v-model="email"
      :label="t('auth.email')"
      type="email"
      autocomplete="username"
      required
    />
    <BaseField
      v-model="password"
      :label="t('auth.password')"
      type="password"
      autocomplete="current-password"
      required
    />
    <button type="submit" class="btn btn-primary w-full" :disabled="busy">
      {{ busy ? t('auth.signingIn') : t('auth.signIn') }}
    </button>
  </form>

  <p class="mt-6 text-sm text-zinc-300">
    {{ t('auth.noAccount') }}
    <RouterLink :to="{ name: 'register' }" class="font-medium text-amber-400 underline">{{
      t('auth.createAccount')
    }}</RouterLink>
  </p>
</template>
