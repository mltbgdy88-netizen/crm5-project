import { Link } from 'react-router-dom'
import { crmYedekIceAktarDosyadan, crmYedekIndir } from '../lib/crmYedekAktarim'
import { crmCard, crmGhostBtn, crmPrimaryBtn } from '../ui/crmUi'

/**
 * Yerel tarayıcı depolaması uyarısı ve JSON yedek indir / yükle.
 * Ayarlar hub ve Genel ayarlar gibi ekranlarda görünürlük için.
 */
export function VeriYerelVeYedekKarti() {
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
      </div>
    </section>
  )
}
