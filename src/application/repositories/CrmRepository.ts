import type { CrmData } from '../../types'

/**
 * CRM aggregate kalıcılığı — yerelde localStorage, ileride HTTP vb. ile değiştirilebilir.
 */
export interface CrmRepository {
  load(): CrmData
  save(data: CrmData): void
}
