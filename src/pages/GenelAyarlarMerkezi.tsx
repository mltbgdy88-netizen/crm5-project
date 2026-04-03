import { useState } from 'react'
import { Link } from 'react-router-dom'
import { VeriYerelVeYedekKarti } from '../components/VeriYerelVeYedekKarti'
import { useCrm } from '../context/CrmContext'
import {
  crmCard,
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
} from '../ui/crmUi'

type Sekme = 'finans' | 'belge' | 'gorev' | 'baglantilar'

export function GenelAyarlarMerkezi() {
  const {
    finansAyar,
    belgeAyar,
    gorevAyar,
    finansGenelAyarGuncelle,
    belgeAyarGuncelle,
    gorevAyarGuncelle,
  } = useCrm()

  const [sekme, setSekme] = useState<Sekme>('finans')
  const [mesaj, setMesaj] = useState('')

  const tab = (id: Sekme, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setSekme(id)}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
        sekme === id
          ? 'bg-[#237078] text-white'
          : 'bg-[#f5f6f8] text-crm-text hover:bg-[#eceef2]'
      }`}
    >
      {label}
    </button>
  )

  function toast() {
    setMesaj('Ayarlar kaydedildi.')
    window.setTimeout(() => setMesaj(''), 2200)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className={crmPageTitle}>Genel ayarlar</h1>
        <p className={crmPageDesc}>
          Tahsilat, belge numaraları ve görev otomasyonu gibi merkezi CRM
          tercihleri. İş akışı ölçüleri (satış / depo / teklif) ayrı modül
          ekranlarıyla uyumludur; burada yalnızca paylaşılan veri katmanı
          güncellenir.
        </p>
      </div>

      <VeriYerelVeYedekKarti />

      <div className="flex flex-wrap gap-2">
        {tab('finans', 'Tahsilat & finans')}
        {tab('belge', 'Belge numaraları')}
        {tab('gorev', 'Görev otomasyonu')}
        {tab('baglantilar', 'Modül bağlantıları')}
      </div>

      {mesaj ? (
        <p className="text-sm font-medium text-emerald-700">{mesaj}</p>
      ) : null}

      {sekme === 'finans' && (
        <form
          className={`${crmCard} space-y-4 p-6`}
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            const fd = new FormData(form)
            const esik = Number(fd.get('tahsilatOnayEsigi'))
            const vade = Number(fd.get('vadeUyariGun'))
            const onekFis = String(fd.get('tahsilatOnek') ?? '').trim()
            const onekMak = String(fd.get('makbuzOnek') ?? '').trim()
            const mkb =
              (form.elements.namedItem('otomatikMakbuz') as HTMLInputElement)
                ?.checked ?? false
            finansGenelAyarGuncelle({
              tahsilatOnayEsigi: Number.isFinite(esik) ? esik : 0,
              vadeUyariGun: Number.isFinite(vade) ? vade : 7,
              otomatikMakbuz: mkb,
              tahsilatOnek: onekFis || finansAyar.tahsilatOnek,
              makbuzOnek: onekMak || finansAyar.makbuzOnek,
            })
            toast()
          }}
        >
          <h2 className="text-base font-semibold text-crm-text">
            Tahsilat politikaları
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={crmLabel}>Finansal onay eşiği (₺)</label>
              <input
                name="tahsilatOnayEsigi"
                type="number"
                min={0}
                className={crmInput}
                defaultValue={finansAyar.tahsilatOnayEsigi}
              />
            </div>
            <div>
              <label className={crmLabel}>Vade hatırlatma penceresi (gün)</label>
              <input
                name="vadeUyariGun"
                type="number"
                min={1}
                max={90}
                className={crmInput}
                defaultValue={finansAyar.vadeUyariGun}
              />
            </div>
            <div>
              <label className={crmLabel}>Tahsilat fiş öneki</label>
              <input
                name="tahsilatOnek"
                className={crmInput}
                defaultValue={finansAyar.tahsilatOnek}
              />
            </div>
            <div>
              <label className={crmLabel}>Makbuz öneki</label>
              <input
                name="makbuzOnek"
                className={crmInput}
                defaultValue={finansAyar.makbuzOnek}
              />
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="otomatikMakbuz"
              defaultChecked={finansAyar.otomatikMakbuz}
            />
            Tahsilat onaylandığında makbuz penceresini otomatik aç
          </label>
          <button type="submit" className={crmPrimaryBtn}>
            Kaydet
          </button>
          <Link to="/finans" className={`${crmGhostBtn} ml-2 inline-block`}>
            Tahsilat ekranına git
          </Link>
        </form>
      )}

      {sekme === 'belge' && (
        <form
          className={`${crmCard} space-y-4 p-6`}
          onSubmit={(e) => {
            e.preventDefault()
            const fd = new FormData(e.currentTarget)
            const yil = Number(fd.get('yil'))
            belgeAyarGuncelle({
              teklifOnek: String(fd.get('teklifOnek') ?? '').trim(),
              satisOnek: String(fd.get('satisOnek') ?? '').trim(),
              yil: Number.isFinite(yil) ? yil : belgeAyar.yil,
            })
            toast()
          }}
        >
          <h2 className="text-base font-semibold text-crm-text">
            Teklif ve satış numaraları
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={crmLabel}>Teklif öneki</label>
              <input
                name="teklifOnek"
                className={crmInput}
                defaultValue={belgeAyar.teklifOnek}
              />
            </div>
            <div>
              <label className={crmLabel}>Satış öneki</label>
              <input
                name="satisOnek"
                className={crmInput}
                defaultValue={belgeAyar.satisOnek}
              />
            </div>
            <div>
              <label className={crmLabel}>Aktif yıl (numara serisi)</label>
              <input
                name="yil"
                type="number"
                className={crmInput}
                defaultValue={belgeAyar.yil}
              />
            </div>
          </div>
          <p className="text-xs text-crm-muted">
            Sıra numaraları işlem sırasında artar; yıl değişiminde üretim
            ortamında dikkatli olun.
          </p>
          <button type="submit" className={crmPrimaryBtn}>
            Kaydet
          </button>
        </form>
      )}

      {sekme === 'gorev' && (
        <form
          className={`${crmCard} space-y-4 p-6`}
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            const fd = new FormData(form)
            const tg = Number(fd.get('teklifSonrasiAramaGun'))
            const mg = Number(fd.get('teslimSonrasiMemnuniyetGun'))
            gorevAyarGuncelle({
              vadeGecikmeOtomatik:
                (form.elements.namedItem('vadeGecikmeOtomatik') as HTMLInputElement)
                  ?.checked ?? false,
              teklifSonrasiAramaGun: Number.isFinite(tg) ? tg : 1,
              teslimSonrasiMemnuniyetGun: Number.isFinite(mg) ? mg : 1,
              durumBildirimi:
                (form.elements.namedItem('durumBildirimi') as HTMLInputElement)
                  ?.checked ?? false,
            })
            toast()
          }}
        >
          <h2 className="text-base font-semibold text-crm-text">
            Görev otomasyonu
          </h2>
          <p className="text-sm text-crm-muted">
            Bu kurallar CRM görev listesine bağlanır; İş Akış Metresi’ndeki ürün
            backlog durumlarından bağımsızdır.
          </p>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="vadeGecikmeOtomatik"
              defaultChecked={gorevAyar.vadeGecikmeOtomatik}
            />
            Vade gecikmesi otomatik görevleri
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={crmLabel}>Teklif sonrası takip (gün)</label>
              <input
                name="teklifSonrasiAramaGun"
                type="number"
                min={0}
                max={30}
                className={crmInput}
                defaultValue={gorevAyar.teklifSonrasiAramaGun}
              />
            </div>
            <div>
              <label className={crmLabel}>Teslim sonrası memnuniyet (gün)</label>
              <input
                name="teslimSonrasiMemnuniyetGun"
                type="number"
                min={0}
                max={60}
                className={crmInput}
                defaultValue={gorevAyar.teslimSonrasiMemnuniyetGun}
              />
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="durumBildirimi"
              defaultChecked={gorevAyar.durumBildirimi}
            />
            Görev durumu değişince tarayıcı bildirimi (demo)
          </label>
          <button type="submit" className={crmPrimaryBtn}>
            Kaydet
          </button>
          <Link to="/gorevler" className={`${crmGhostBtn} ml-2 inline-block`}>
            Görevler
          </Link>
        </form>
      )}

      {sekme === 'baglantilar' && (
        <div className={`${crmCard} space-y-3 p-6`}>
          <h2 className="text-base font-semibold text-crm-text">
            İlgili modül ekranları
          </h2>
          <p className="text-sm text-crm-muted">
            Ayrıntılı satış, finans ve depo kuralları bu sayfalarda yönetilir.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link to="/ayarlar/satis-ayarlari" className={crmGhostBtn}>
              Satış ayarları
            </Link>
            <Link to="/ayarlar/finans-ayarlari" className={crmGhostBtn}>
              Finans ayarları
            </Link>
            <Link to="/ayarlar/operasyon-ayarlari" className={crmGhostBtn}>
              Operasyon ayarları
            </Link>
            <Link to="/ayarlar/bildirim-whatsapp" className={crmGhostBtn}>
              Bildirim &amp; WhatsApp
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
