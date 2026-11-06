import { computed, reactive, ref } from 'vue'
import { applySettings, contacts, type StoreSettings } from '@/config/site'
import { settingsService } from '@/services/settings.service'
import { adminCopy } from '@/components/admin/adminCopy'
import { useToastStore } from '@/stores/toast'
import type { ApiError } from '@/types'

/** 593984704417 → 0984704417: así lo reconoce el personal. */
function toLocal(number: string): string {
  return number.startsWith('593') ? `0${number.slice(3)}` : number
}

export function useAdminSettings() {
  const toast = useToastStore()
  const whatsapp = reactive(Object.fromEntries(contacts.map((c) => [c.key, ''])) as StoreSettings['whatsapp'])
  const enabled = reactive(Object.fromEntries(contacts.map((c) => [c.key, true])) as StoreSettings['enabled'])
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')
  const noneActive = computed(() => contacts.every((c) => !enabled[c.key]))

  function fill(settings: StoreSettings) {
    for (const c of contacts) {
      whatsapp[c.key] = toLocal(settings.whatsapp[c.key] ?? '')
      enabled[c.key] = settings.enabled[c.key] !== false
    }
  }

  async function load() {
    loading.value = true
    error.value = ''
    try {
      fill(await settingsService.load())
    } catch (e) {
      error.value = (e as ApiError).message
    } finally {
      loading.value = false
    }
  }

  async function save() {
    if (noneActive.value) return toast.error(adminCopy.settings.noneActive)
    saving.value = true
    try {
      const settings = await settingsService.update({ whatsapp: { ...whatsapp }, enabled: { ...enabled } })
      fill(settings)
      applySettings(settings)
      toast.success(adminCopy.settings.saved)
    } catch (e) {
      toast.error((e as ApiError).message)
    } finally {
      saving.value = false
    }
  }

  load()
  return { contacts, whatsapp, enabled, noneActive, loading, saving, error, load, save }
}
