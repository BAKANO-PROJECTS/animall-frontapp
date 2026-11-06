import APIBase from './httpBase'
import type { ContactKey } from '@/config/site'

export type WhatsappNumbers = Record<ContactKey, string>

class SettingsService extends APIBase {
  async whatsapp(): Promise<WhatsappNumbers> {
    const { data } = await this.get<{ whatsapp: WhatsappNumbers }>('settings')
    return data.whatsapp
  }

  async updateWhatsapp(input: Partial<WhatsappNumbers>): Promise<WhatsappNumbers> {
    const { data } = await this.patch<{ whatsapp: WhatsappNumbers }>('admin/settings', { whatsapp: input })
    return data.whatsapp
  }
}

export const settingsService = new SettingsService()
