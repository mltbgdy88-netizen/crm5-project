import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SirketBilgileriFormu } from '../components/SirketBilgileriFormu'
import { useCrm } from '../context/CrmContext'
import {
  KURULUM_SIHIRBAZI_GUNCELLENDI,
  kurulumSihirbaziOku,
  kurulumSihirbaziYaz,
} from '../lib/kurulumSihirbaziDepolama'
import {
  aktiviteEkle,
  orgYonetimOku,
  orgYonetimYaz,
} from '../lib/orgYonetimiDepolama'
import type {
  OrgKullanici,
  OrgYonetimDurumu,
  SistemRolu,
} from '../lib/orgYonetimiTipleri'
import { SISTEM_ROL_LABEL } from '../lib/orgYonetimiTipleri'
import {
  crmCard,
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
} from '../ui/crmUi'

const ADIMLAR = [
  'Firma',
  'Kullanıcı',
  'Finans & stok tercihi',
  'WhatsApp',
  'Özet',
] as const

export function KurulumSihirbaziSayfasi() {
  const navigate = useNavigate()
  const {
    finansAyar,
    finansGenelAyarGuncelle,
    whatsappOtomasyon,
    whatsappOtomasyonGuncelle,
  } = useCrm()

  const [adim, setAdim] = useState(0)
  const [org, setOrg] = useState<OrgYonetimDurumu>(() => orgYonetimOku())
  const [yeniAd, setYeniAd] = useState('')
  const [yeniEmail, setYeniEmail] = useState('')
  const [yeniRol, setYeniRol] = useState<SistemRolu>('personel')
  const finFormRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    orgYonetimYaz(org)
  }, [org])

  function finAdimUygula(form: HTMLFormElement) {
    const fd = new FormData(form)
    const esik = Number(fd.get('tahsilatOnayEsigi'))
    const vade = Number(fd.get('vadeUyariGun'))
    const depoAcik =
      (form.elements.namedItem('depoModul') as HTMLInputElement)?.checked ??
      true
    finansGenelAyarGuncelle({
      tahsilatOnayEsigi: Number.isFinite(esik) ? esik : 0,
      vadeUyariGun: Number.isFinite(vade) ? vade : 7,
    })
    setOrg((d) => ({
      ...d,
      modulGorunur: { ...d.modulGorunur, depo: depoAcik },
    }))
  }

  function kullaniciEkle(e: React.FormEvent) {
    e.preventDefault()
    const ad = yeniAd.trim()
    if (!ad) return
    const uid = org.oturum.aktifKullaniciId ?? 'u-admin'
    const k: OrgKullanici = {
      id: crypto.randomUUID(),
      ad,
      email:
        yeniEmail.trim() ||
        `${ad.replace(/\s+/g, '.').toLowerCase()}@sirket.local`,
      rol: yeniRol,
      subeId: null,
      aktif: true,
      olusturma: new Date().toISOString(),
    }
    setOrg((d) =>
      aktiviteEkle(
        { ...d, kullanicilar: [...d.kullanicilar, k] },
        uid,
        'kurulum_kullanici',
        ad,
      ),
    )
    setYeniAd('')
    setYeniEmail('')
  }

  function tamamla() {
    if (finFormRef.current) finAdimUygula(finFormRef.current)
    const d = {
      tamamlandi: true,
      tamamlanmaZamani: new Date().toISOString(),
    }
    kurulumSihirbaziYaz(d)
    window.dispatchEvent(new Event(KURULUM_SIHIRBAZI_GUNCELLENDI))
    navigate('/')
  }

  function ileri() {
    if (adim === 2 && finFormRef.current) {
      finAdimUygula(finFormRef.current)
    }
    setAdim((i) => Math.min(ADIMLAR.length - 1, i + 1))
  }

  const tamamOnce = kurulumSihirbaziOku().tamamlandi

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[#237078]">
          İlk kurulum
        </p>
        <h1 className={crmPageTitle}>Kurulum sihirbazı</h1>
        <p className={crmPageDesc}>
          Adımlar yerel tarayıcıda kaydedilir. İş Akış Metresi ürün backlog
          takibidir; bu sihirbaz operasyonel CRM verisini hazırlar.
        </p>
        {tamamOnce ? (
          <p className="mt-2 text-sm text-amber-800">
            Daha önce tamamlanmış görünüyor. İsterseniz ayarları güncelleyip tekrar
            kaydedebilirsiniz.
          </p>
        ) : null}
      </div>

      <ol className="flex flex-wrap gap-2 text-xs">
        {ADIMLAR.map((label, i) => (
          <li
            key={label}
            className={`rounded-full px-3 py-1 font-medium ${
              i === adim
                ? 'bg-[#237078] text-white'
                : i < adim
                  ? 'bg-emerald-100 text-emerald-900'
                  : 'bg-[#f5f6f8] text-crm-muted'
            }`}
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      {adim === 0 && (
        <div className={`${crmCard} space-y-4 p-6`}>
          <h2 className="text-base font-semibold text-crm-text">Firma bilgileri</h2>
          <SirketBilgileriFormu
            sirket={org.sirket}
            onPatch={(p) =>
              setOrg((d) => ({ ...d, sirket: { ...d.sirket, ...p } }))
            }
          />
        </div>
      )}

      {adim === 1 && (
        <div className={`${crmCard} space-y-4 p-6`}>
          <h2 className="text-base font-semibold text-crm-text">
            İlk ekip kullanıcısı (isteğe bağlı)
          </h2>
          <form className="flex flex-wrap items-end gap-3" onSubmit={kullaniciEkle}>
            <div className="min-w-[140px] flex-1">
              <label className={crmLabel}>Ad soyad</label>
              <input
                className={crmInput}
                value={yeniAd}
                onChange={(e) => setYeniAd(e.target.value)}
              />
            </div>
            <div className="min-w-[160px] flex-1">
              <label className={crmLabel}>E-posta</label>
              <input
                type="email"
                className={crmInput}
                value={yeniEmail}
                onChange={(e) => setYeniEmail(e.target.value)}
              />
            </div>
            <div className="min-w-[120px]">
              <label className={crmLabel}>Rol</label>
              <select
                className={crmInput}
                value={yeniRol}
                onChange={(e) => setYeniRol(e.target.value as SistemRolu)}
              >
                {(Object.keys(SISTEM_ROL_LABEL) as SistemRolu[]).map((r) => (
                  <option key={r} value={r}>
                    {SISTEM_ROL_LABEL[r]}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className={crmPrimaryBtn}>
              Ekle
            </button>
          </form>
          <p className="text-sm text-crm-muted">
            Rol matrisi için{' '}
            <Link className="text-[#237078] hover:underline" to="/ayarlar/kullanici-yetki">
              Kullanıcı ve yetki
            </Link>{' '}
            sayfasını kullanın.
          </p>
        </div>
      )}

      {adim === 2 && (
        <form
          ref={finFormRef}
          className={`${crmCard} space-y-4 p-6`}
          onSubmit={(e) => {
            e.preventDefault()
            finAdimUygula(e.currentTarget)
          }}
        >
          <h2 className="text-base font-semibold text-crm-text">
            Finans ve depo görünürlüğü
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={crmLabel}>Tahsilat onay eşiği (₺)</label>
              <input
                name="tahsilatOnayEsigi"
                className={crmInput}
                type="number"
                min={0}
                defaultValue={finansAyar.tahsilatOnayEsigi}
              />
            </div>
            <div>
              <label className={crmLabel}>Vade uyarı penceresi (gün)</label>
              <input
                name="vadeUyariGun"
                className={crmInput}
                type="number"
                min={1}
                max={90}
                defaultValue={finansAyar.vadeUyariGun}
              />
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="depoModul"
              defaultChecked={org.modulGorunur.depo !== false}
            />
            Depo / stok modülü menüde açık kalsın
          </label>
          <button type="submit" className={crmGhostBtn}>
            Bu adımı şimdi kaydet
          </button>
        </form>
      )}

      {adim === 3 && (
        <div className={`${crmCard} space-y-4 p-6`}>
          <h2 className="text-base font-semibold text-crm-text">
            WhatsApp hattı (ülke kodu ile)
          </h2>
          <input
            className={crmInput}
            value={whatsappOtomasyon.sirketWaTelefon}
            onChange={(e) =>
              whatsappOtomasyonGuncelle({
                sirketWaTelefon: e.target.value.replace(/\D/g, ''),
              })
            }
            placeholder="905551112233"
          />
          <p className="text-xs text-crm-muted">
            Şablonlar ve otomasyon bayrakları{' '}
            <Link className="text-[#237078] hover:underline" to="/ayarlar/bildirim-whatsapp">
              Bildirim &amp; WhatsApp
            </Link>{' '}
            ekranından yönetilir.
          </p>
        </div>
      )}

      {adim === 4 && (
        <div className={`${crmCard} space-y-3 p-6`}>
          <h2 className="text-base font-semibold text-crm-text">Özet</h2>
          <ul className="list-inside list-disc space-y-1 text-sm text-crm-muted">
            <li>Firma: {org.sirket.ticariUnvan || '—'}</li>
            <li>Kullanıcı sayısı: {org.kullanicilar.length}</li>
            <li>
              Onay eşiği: {finansAyar.tahsilatOnayEsigi} ₺ · Vade uyarısı:{' '}
              {finansAyar.vadeUyariGun} gün
            </li>
            <li>Depo modülü: {org.modulGorunur.depo ? 'açık' : 'kapalı'}</li>
            <li>WhatsApp hattı: {whatsappOtomasyon.sirketWaTelefon || '—'}</li>
          </ul>
          <button type="button" className={crmPrimaryBtn} onClick={tamamla}>
            Kurulumu tamamla
          </button>
        </div>
      )}

      <div className="flex flex-wrap justify-between gap-3">
        <button
          type="button"
          className={crmGhostBtn}
          disabled={adim === 0}
          onClick={() => setAdim((i) => Math.max(0, i - 1))}
        >
          Geri
        </button>
        {adim < ADIMLAR.length - 1 ? (
          <button type="button" className={crmPrimaryBtn} onClick={ileri}>
            İleri
          </button>
        ) : (
          <Link to="/onboarding" className={crmGhostBtn}>
            Onboarding merkezi
          </Link>
        )}
      </div>
    </div>
  )
}
