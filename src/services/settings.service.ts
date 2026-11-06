import APIBase from './httpBase'
import type { StoreSettings } from '@/config/site'

export type SettingsInput = { whatsapp?: Partial<StoreSettings['whatsapp']>; enabled?: Partial<StoreSettings['enabled']> }

class SettingsService extends APIBase {
  async load(): Promise<StoreSettings> {
    const { data } = await this.get<StoreSettings>('settings')
    return data
  }

  async update(input: SettingsInput): Promise<StoreSettings> {
    const { data } = await this.patch<StoreSettings>('admin/settings', input)
    return data
  }
}

export const settingsService = new SettingsService()
