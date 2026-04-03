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
