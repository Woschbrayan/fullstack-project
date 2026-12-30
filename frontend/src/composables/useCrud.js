import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import api, { errorKey } from '@/services/api'

/** List, save and delete for one API resource, with its interface state. */
export function useCrud(resource) {
  const { t, te } = useI18n()
  const items = ref([])
  const total = ref(0)
  const loading = ref(true)
  const saving = ref(false)
  const loadError = ref('')
  const formError = ref('')
  const notice = ref('')
  let lastRequest = 0

  const explain = (error) => t(errorKey(error, te))

  async function load(params) {
    const request = ++lastRequest
    loading.value = true
    loadError.value = ''

    try {
      const { data, headers } = await api.get(`/${resource}`, { params })

      // Ignores slow answers of an outdated search.
      if (request === lastRequest) {
        items.value = data
        total.value = Number(headers?.['x-total-count'] ?? data.length)
      }
    } catch (error) {
      if (request === lastRequest) {
        loadError.value = explain(error)
      }
    } finally {
      if (request === lastRequest) {
        loading.value = false
      }
    }
  }

  async function run(action, success) {
    saving.value = true
    formError.value = ''
    notice.value = ''

    try {
      await action()
      notice.value = success
      return true
    } catch (error) {
      formError.value = explain(error)
      return false
    } finally {
      saving.value = false
    }
  }

  const save = (id, data, success) =>
    run(() => (id ? api.put(`/${resource}/${id}`, data) : api.post(`/${resource}`, data)), success)

  const remove = (id, success) => run(() => api.delete(`/${resource}/${id}`), success)

  return { items, total, loading, saving, loadError, formError, notice, load, save, remove }
}
