import type { CrmRepository } from '../../application/repositories/CrmRepository'
import type { CrmData } from '../../types'
import { veriKaydet, veriYukle } from '../../lib/persistence'

/**
 * Tarayıcı localStorage — `crm5-data-v1` anahtarı ve normalize mantığı `persistence.ts` içinde kalır.
 */
export function createLocalCrmRepository(): CrmRepository {
  return {
    load: () => veriYukle(),
    save: (data: CrmData) => {
      veriKaydet(data)
    },
  }
}
