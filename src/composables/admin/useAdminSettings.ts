import { reactive, ref } from 'vue'
import { applyWhatsapp, contacts } from '@/config/site'
import { settingsService, type WhatsappNumbers } from '@/services/settings.service'
import { adminCopy } from '@/components/admin/adminCopy'
import { useToastStore } from '@/stores/toast'
import type { ApiError } from '@/types'

/** 593984704417 → 0984704417: así lo reconoce el personal. */
function toLocal(number: string): string {
  return number.startsWith('593') ? `0${number.slice(3)}` : number
}

export function useAdminSettings() {
  const toast = useToastStore()
  const form = reactive(Object.fromEntries(contacts.map((c) => [c.key, ''])) as WhatsappNumbers)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')

  function fill(numbers: WhatsappNumbers) {
    for (const c of contacts) form[c.key] = toLocal(numbers[c.key] ?? '')
  }

  async function load() {
    loading.value = true
    error.value = ''
    try {
      fill(await settingsService.whatsapp())
    } catch (e) {
      error.value = (e as ApiError).message
    } finally {
      loading.value = false
    }
  }

  async function save() {
    saving.value = true
    try {
      const numbers = await settingsService.updateWhatsapp({ ...form })
      fill(numbers)
      applyWhatsapp(numbers)
      toast.success(adminCopy.settings.saved)
    } catch (e) {
      toast.error((e as ApiError).message)
    } finally {
      saving.value = false
    }
  }

  load()
  return { contacts, form, loading, saving, error, load, save }
}
