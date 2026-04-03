import type { CrmData, CrmDataMeta, Teklif } from '../types'

function clampKapanisOlasiligi(v: unknown): number {
  const n = Number(v)
  if (Number.isNaN(n)) return 45
  return Math.max(0, Math.min(100, Math.round(n)))
}

function migrateTeklif(t: Teklif): Teklif {
  const raw = t as Teklif & { sicakFirsat?: boolean; kapanisOlasiligiYuzde?: number }
  return {
    ...t,
    sicakFirsat: typeof raw.sicakFirsat === 'boolean' ? raw.sicakFirsat : false,
    kapanisOlasiligiYuzde: clampKapanisOlasiligi(raw.kapanisOlasiligiYuzde),
  }
}

/** Mevcut persistence şema sürümü (meta + normalize sözleşmesi). */
export const CRM_SCHEMA_VERSION_CURRENT = 1

/**
 * Yerel depolama / tek kullanıcı için sabit kiracı kimliği.
 * Gerçek multi-tenant öncesi tüm yüklemeler bu değerle normalize edilir.
 */
export const CRM_DEFAULT_TENANT_ID = 'local-default-tenant'

export function defaultCrmDataMeta(): CrmDataMeta {
  return {
    schemaVersion: CRM_SCHEMA_VERSION_CURRENT,
    tenantId: CRM_DEFAULT_TENANT_ID,
    branchId: null,
  }
}

/**
 * Ham JSON’daki `meta` alanını okur; yoksa veya eksikse varsayılanlarla doldurur.
 * Eski kayıtlarda `meta` olmadığı için bu tek meta migrasyon girişidir.
 */
export function migrateCrmMetaFromRaw(rawMeta: unknown): CrmDataMeta {
  const base = defaultCrmDataMeta()
  if (rawMeta === null || rawMeta === undefined || typeof rawMeta !== 'object') {
    return base
  }
  const o = rawMeta as Record<string, unknown>
  const sv = Number(o.schemaVersion)
  const tenantId =
    typeof o.tenantId === 'string' && o.tenantId.trim()
      ? o.tenantId.trim()
      : base.tenantId
  let branchId: string | null = base.branchId
  if (o.branchId === null || o.branchId === undefined) {
    branchId = null
  } else if (typeof o.branchId === 'string') {
    branchId = o.branchId
  }
  return {
    schemaVersion: Number.isFinite(sv) && sv >= 1 ? sv : base.schemaVersion,
    tenantId,
    branchId,
  }
}

/**
 * Normalize edilmiş `CrmData` için doküman geneli migrasyon zinciri.
 * Şu an (v1): yapısal ek dönüşüm yok; ileride `schemaVersion` adımları burada.
 */
export function migrateCrmDataAfterLoad(data: CrmData): CrmData {
  let d = data
  if (d.meta.schemaVersion < CRM_SCHEMA_VERSION_CURRENT) {
    d = {
      ...d,
      meta: {
        ...d.meta,
        schemaVersion: CRM_SCHEMA_VERSION_CURRENT,
      },
    }
  }
  d = {
    ...d,
    tedarikciler: d.tedarikciler ?? [],
    teklifler: d.teklifler.map(migrateTeklif),
  }
  return d
}
