import { DEMO_SEED } from '../data/demoSeed'
import { crmDisaAktarJson, crmIceAktarJson } from './persistence'

/** Tam CRM verisini JSON dosyası olarak indirir. */
export function crmYedekIndir(): void {
  const blob = new Blob([crmDisaAktarJson()], {
    type: 'application/json',
  })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `crm5-yedek-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(a.href)
}

/**
 * JSON yedek dosyasını okur; onay sonrası içe aktarır ve başarıda sayfayı yeniler.
 * @returns iptal | geçersiz_json | içe_aktarılamadı | tamam
 */
export async function crmYedekIceAktarDosyadan(
  f: File,
): Promise<'iptal' | 'gecersiz_json' | 'ice_aktarilamadi' | 'tamam'> {
  const text = await f.text()
  let ham: unknown
  try {
    ham = JSON.parse(text)
  } catch {
    return 'gecersiz_json'
  }
  if (
    !window.confirm(
      'Mevcut CRM verisi bu dosyayla değiştirilecek. Devam edilsin mi?',
    )
  ) {
    return 'iptal'
  }
  const r = crmIceAktarJson(ham)
  if (!r.ok) {
    alert(`İçe aktarılamadı: ${r.hata ?? ''}`)
    return 'ice_aktarilamadi'
  }
  window.location.reload()
  return 'tamam'
}

/**
 * Yerleşik `DEMO_SEED` paketini yedek içe aktarımı ile aynı yola yazar:
 * `crmIceAktarJson` → normalize + `veriKaydet`.
 * Çağıran; güvenlik onaylarını UI’da vermeli; bu fonksiyon sessiz uygular.
 */
export function crmDemoSeedUygula(): { ok: boolean; hata?: string } {
  try {
    const kopya: unknown = JSON.parse(JSON.stringify(DEMO_SEED))
    return crmIceAktarJson(kopya)
  } catch (e) {
    return { ok: false, hata: e instanceof Error ? e.message : String(e) }
  }
}
