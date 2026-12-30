<script setup>
import { useId } from 'vue'
import { useI18n } from 'vue-i18n'
import BaseField from '@/components/BaseField.vue'
import ManagedList from '@/components/ManagedList.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const { t } = useI18n()
const roleField = useId()

const toForm = (user) => ({
  name: user?.name ?? '',
  email: user?.email ?? '',
  password: '',
  role: user?.role ?? 'USER',
})

/** New accounts always start as regular users; roles change on edit. */
function toPayload({ name, email, password, role }, user) {
  return user.id ? { name, email, role, ...(password && { password }) } : { name, email, password }
}

const canDelete = (user) => user.id !== auth.user?.id
</script>

<template>
  <ManagedList
    resource="users"
    texts="users"
    :to-form="toForm"
    :to-payload="toPayload"
    :can-delete="canDelete"
  >
    <template #details="{ item }">
      <p class="break-all text-sm text-zinc-400">
        {{ item.email }} · {{ t(`users.roles.${item.role}`)
        }}<template v-if="item.id === auth.user?.id"> · {{ t('users.you') }}</template>
      </p>
    </template>
    <template #form="{ form, isNew }">
      <BaseField
        v-model="form.name"
        :label="t('common.name')"
        maxlength="191"
        autocomplete="off"
        required
      />
      <BaseField
        v-model="form.email"
        :label="t('auth.email')"
        type="email"
        maxlength="191"
        autocomplete="off"
        required
      />
      <BaseField
        v-model="form.password"
        :label="isNew ? t('auth.password') : t('users.passwordOptional')"
        :hint="t('auth.passwordHint')"
        type="password"
        minlength="8"
        maxlength="72"
        autocomplete="new-password"
        :required="isNew"
      />
      <div v-if="!isNew">
        <label class="label" :for="roleField">{{ t('users.role') }}</label>
        <select :id="roleField" v-model="form.role" class="input">
          <option v-for="role in ['USER', 'ADMIN']" :key="role" :value="role">
            {{ t(`users.roles.${role}`) }}
          </option>
        </select>
      </div>
    </template>
  </ManagedList>
</template>
