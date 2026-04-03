import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  crmDemoSeedUygula,
  crmYedekIceAktarDosyadan,
  crmYedekIndir,
} from '../lib/crmYedekAktarim'
import {
  crmCard,
  crmGhostBtn,
  crmPrimaryBtn,
  crmSecondaryBtn,
} from '../ui/crmUi'
import { Modal } from './Modal'

const DEMO_ONAY_KELIMESI = 'DEMO'

/**
 * Yerel tarayıcı depolaması uyarısı, JSON yedek indir / yükle ve kontrollü demo veri akışı.
 * Ayarlar hub ve Genel ayarlar gibi ekranlarda görünür.
 */
export function VeriYerelVeYedekKarti() {
  const [demoModal, setDemoModal] = useState(false)
  const [demoAdim, setDemoAdim] = useState<1 | 2>(1)
  const [riskOkudum, setRiskOkudum] = useState(false)
  const [demoOnayMetni, setDemoOnayMetni] = useState('')

  const demoModalKapat = useCallback(() => {
    setDemoModal(false)
    setDemoAdim(1)
    setRiskOkudum(false)
    setDemoOnayMetni('')
  }, [])

  const demoYukleSonAdim = useCallback(() => {
    if (demoOnayMetni.trim() !== DEMO_ONAY_KELIMESI) {
      window.alert(
        `Onay metni eşleşmedi. Yüklemek için tam olarak ${DEMO_ONAY_KELIMESI} yazın.`,
      )
      return
    }
    const sonuc = crmDemoSeedUygula()
    if (!sonuc.ok) {
      window.alert(`Demo veri uygulanamadı: ${sonuc.hata ?? 'Bilinmeyen hata'}`)
      return
    }
    window.location.reload()
  }, [demoOnayMetni])

  return (
    <section
      className={`${crmCard} space-y-3 border-l-4 border-l-amber-500 bg-amber-50/90 p-4 dark:bg-amber-950/20`}
      aria-labelledby="veri-yerel-baslik"
    >
      <h2
        id="veri-yerel-baslik"
        className="text-sm font-semibold text-crm-text"
      >
        Veri bu tarayıcıda tutuluyor
      </h2>
      <p className="text-sm leading-relaxed text-crm-muted">
        CRM kayıtlarınız bu cihazdaki tarayıcıda (yerel depolama) saklanır; sunucuya
        otomatik yedeklenmez. Önbelleği veya site verisini silerseniz, farklı bir
        tarayıcı veya bilgisayar kullanırsanız veriye erişemeyebilirsiniz. Düzenli
        olarak <strong>yedek indirin</strong>.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={crmPrimaryBtn} onClick={() => crmYedekIndir()}>
          Yedek indir (JSON)
        </button>
        <label className={`${crmGhostBtn} cursor-pointer`}>
          Yedekten yükle
          <input
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (f) {
                const sonuc = await crmYedekIceAktarDosyadan(f)
                if (sonuc === 'gecersiz_json') alert('Geçersiz JSON.')
              }
              e.target.value = ''
            }}
          />
        </label>
        <Link
          to="/ayarlar/saas-kurulum?sekme=veri"
          className={crmGhostBtn}
        >
          İçe / dışa aktar (ayrıntılı)
        </Link>
        <button
          type="button"
          className={`${crmGhostBtn} border-amber-800/25 text-crm-text hover:border-amber-800/40`}
          onClick={() => {
            setDemoModal(true)
            setDemoAdim(1)
            setRiskOkudum(false)
            setDemoOnayMetni('')
          }}
        >
          Demo veri yükle…
        </button>
      </div>

      <p className="text-xs leading-relaxed text-crm-muted">
        <span className="font-medium text-crm-text">Hızlı duman testi</span> (modül
        yetkisine bağlı): Ana Sayfa → Müşteriler → Teklifler → Satış arşivi → Finans →
        Depo.
      </p>

      <Modal
        open={demoModal}
        onClose={demoModalKapat}
        title={
          demoAdim === 1
            ? 'Demo veri yükleme — uyarı'
            : 'Demo veri yükleme — son onay'
        }
      >
        {demoAdim === 1 ? (
          <div className="space-y-4 text-sm text-crm-text">
            <div className="rounded-lg border border-red-200 bg-red-50/90 px-3 py-2.5 text-red-950 dark:border-red-900/50 dark:bg-red-950/25 dark:text-red-100">
              <p className="font-semibold">Mevcut CRM veriniz silinerek değiştirilecek</p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-[13px] leading-relaxed">
                <li>
                  Yerel depodaki müşteri, teklif, satış, depo, finans ve görev kayıtları{' '}
                  <strong>hazır örnek veri paketiyle tamamen değişir</strong>; geri alma yalnızca
                  daha önce aldığınız <strong>JSON yedek</strong> ile mümkündür.
                </li>
                <li>Bu işlem org / SaaS kimlik ayarlarınızı otomatik silmez; yalnızca CRM veri paketini değiştirir.</li>
                <li>Devam etmeden önce <strong>yedek indirmeniz</strong> şiddetle önerilir.</li>
              </ul>
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-crm-border bg-crm-canvas/50 px-3 py-2.5">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-crm-border"
                checked={riskOkudum}
                onChange={(e) => setRiskOkudum(e.target.checked)}
              />
              <span className="text-[13px] leading-snug text-crm-text">
                Mevcut verilerimin örnek paket ile değişeceğini; kurtarmanın yalnızca yedekten
                olacağını anladım.
              </span>
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={crmPrimaryBtn} onClick={() => crmYedekIndir()}>
                Önce yedek indir
              </button>
              <button type="button" className={crmGhostBtn} onClick={demoModalKapat}>
                İptal
              </button>
              <button
                type="button"
                className={crmSecondaryBtn}
                disabled={!riskOkudum}
                onClick={() => setDemoAdim(2)}
              >
                Riski kabul ediyorum — ileri
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-crm-text">
            <p className="text-crm-muted">
              Son adım: yüklemeyi kesinleştirmek için aşağıya büyük harflerle{' '}
              <strong className="text-crm-text">{DEMO_ONAY_KELIMESI}</strong> yazın.
            </p>
            <input
              type="text"
              autoComplete="off"
              className="w-full rounded-lg border border-crm-border bg-crm-surface px-3 py-2 text-sm font-mono text-crm-text shadow-sm focus:border-crm-brand/40 focus:outline-none focus:ring-2 focus:ring-crm-accent/60"
              placeholder={DEMO_ONAY_KELIMESI}
              value={demoOnayMetni}
              onChange={(e) => setDemoOnayMetni(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={crmGhostBtn}
                onClick={() => {
                  setDemoAdim(1)
                  setDemoOnayMetni('')
                }}
              >
                Geri
              </button>
              <button type="button" className={crmGhostBtn} onClick={demoModalKapat}>
                İptal
              </button>
              <button
                type="button"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-900 shadow-sm transition hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-100 dark:hover:bg-red-950/50"
                onClick={demoYukleSonAdim}
              >
                Demo veriyi yükle ve sayfayı yenile
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
