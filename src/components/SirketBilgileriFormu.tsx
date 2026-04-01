import type { OrgSirketBilgisi } from '../lib/orgYonetimiTipleri'
import { crmInput, crmLabel } from '../ui/crmUi'

type Props = {
  sirket: OrgSirketBilgisi
  onPatch: (p: Partial<OrgSirketBilgisi>) => void
  /** Logo için dosya seçimi (data URL) */
  logoYukleme?: boolean
}

export function SirketBilgileriFormu({
  sirket,
  onPatch,
  logoYukleme = true,
}: Props) {
  function logoDosya(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f || !f.type.startsWith('image/')) return
    const r = new FileReader()
    r.onload = () => {
      const url = typeof r.result === 'string' ? r.result : ''
      onPatch({ logoDataUrl: url })
    }
    r.readAsDataURL(f)
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="md:col-span-2">
        <label className={crmLabel}>Ticari ünvan</label>
        <input
          className={crmInput}
          value={sirket.ticariUnvan}
          onChange={(e) => onPatch({ ticariUnvan: e.target.value })}
        />
      </div>
      <div>
        <label className={crmLabel}>Vergi no</label>
        <input
          className={crmInput}
          value={sirket.vergiNo}
          onChange={(e) => onPatch({ vergiNo: e.target.value })}
        />
      </div>
      <div>
        <label className={crmLabel}>Vergi dairesi</label>
        <input
          className={crmInput}
          value={sirket.vergiDairesi}
          onChange={(e) => onPatch({ vergiDairesi: e.target.value })}
        />
      </div>
      <div>
        <label className={crmLabel}>Telefon</label>
        <input
          className={crmInput}
          value={sirket.telefon}
          onChange={(e) => onPatch({ telefon: e.target.value })}
        />
      </div>
      <div>
        <label className={crmLabel}>E-posta</label>
        <input
          type="email"
          className={crmInput}
          value={sirket.eposta}
          onChange={(e) => onPatch({ eposta: e.target.value })}
        />
      </div>
      <div className="md:col-span-2">
        <label className={crmLabel}>Adres</label>
        <textarea
          className={`${crmInput} min-h-[80px]`}
          value={sirket.adres}
          onChange={(e) => onPatch({ adres: e.target.value })}
        />
      </div>
      <div className="md:col-span-2">
        <label className={crmLabel}>Belge üst başlığı (fiş / teklif üst metin)</label>
        <input
          className={crmInput}
          value={sirket.belgeUstBaslik}
          onChange={(e) => onPatch({ belgeUstBaslik: e.target.value })}
          placeholder="Örn. Örnek Ltd. Şti."
        />
      </div>
      {logoYukleme && (
        <div className="md:col-span-2 space-y-2">
          <label className={crmLabel}>Logo (yerel önizleme)</label>
          <div className="flex flex-wrap items-end gap-3">
            {sirket.logoDataUrl ? (
              <img
                src={sirket.logoDataUrl}
                alt=""
                className="h-14 max-w-[160px] rounded border border-crm-border object-contain"
              />
            ) : null}
            <input type="file" accept="image/*" onChange={logoDosya} />
            {sirket.logoDataUrl ? (
              <button
                type="button"
                className="text-sm text-crm-muted underline"
                onClick={() => onPatch({ logoDataUrl: '' })}
              >
                Logoyu kaldır
              </button>
            ) : null}
          </div>
          <p className="text-xs text-crm-muted">
            Üst bardaki logo için ayrıca SaaS ve kurulum ekranındaki tenant logosu
            kullanılabilir; buradaki alan kurumsal ve belge önizlemeleri içindir.
          </p>
        </div>
      )}
    </div>
  )
}
