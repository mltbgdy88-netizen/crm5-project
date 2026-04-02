import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import {
  belgeOzetiYerel,
  buMusteriyeNeYapilmali,
  churnRiskYerel,
  hareketlerdenMesajOzeti,
  kacanFirsatYerel,
  musteriRiskAnaliziYerel,
  satisAnomalileriYerel,
  satisSonrasiTakipOnerileri,
  segmentOnerisiYerel,
  tahsilatGecikmeTahminiYerel,
  temsilciGunlukOdak,
  urunOnerisiMusteriTipine,
  veriTemizlikOnerileri,
} from '../lib/aiYerelMotor'
import {
  kampanyaMetniUret,
  satisSonrasiTakipMetni,
  teklifGirisParagrafi,
  whatsappTaslakUret,
} from '../lib/aiMetinSablon'
import {
  crmCard,
  crmGhostBtn,
  crmInput,
  crmLabel,
  crmLink,
  crmPageDesc,
  crmPageTitle,
  crmPrimaryBtn,
} from '../ui/crmUi'

const kutu = `${crmCard} p-5`

export function YapayZekaPanel() {
  const {
    customers,
    satislar,
    tahsilatlar,
    teklifler,
    deals,
    gorevler,
    urunler,
    customerById,
  } = useCrm()

  const [musteriId, setMusteriId] = useState('')
  const [temsilci, setTemsilci] = useState('')
  const [belgeBaslik, setBelgeBaslik] = useState('Teklif / sözleşme')
  const [belgeGovde, setBelgeGovde] = useState('')
  const [sesNot, setSesNot] = useState('')

  const m = musteriId ? customerById(musteriId) : undefined

  const risk = useMemo(
    () => (m ? musteriRiskAnaliziYerel(m, satislar, tahsilatlar) : null),
    [m, satislar, tahsilatlar],
  )
  const churn = useMemo(() => (m ? churnRiskYerel(m) : null), [m])
  const tahmin = useMemo(
    () => (m ? tahsilatGecikmeTahminiYerel(m, satislar, tahsilatlar) : null),
    [m, satislar, tahsilatlar],
  )
  const hareketOzet = useMemo(
    () => (m ? hareketlerdenMesajOzeti(m) : ''),
    [m],
  )
  const neYap = useMemo(
    () =>
      m
        ? buMusteriyeNeYapilmali(m, satislar, tahsilatlar, teklifler, gorevler)
        : [],
    [m, satislar, tahsilatlar, teklifler, gorevler],
  )
  const urunOner = useMemo(
    () => (m ? urunOnerisiMusteriTipine(m, urunler) : []),
    [m, urunler],
  )
  const sonrasi = useMemo(
    () => (m ? satisSonrasiTakipOnerileri(m, satislar) : []),
    [m, satislar],
  )
  const sonSatisNo = useMemo(() => {
    if (!m) return '—'
    const s = [...satislar]
      .filter((x) => x.musteriId === m.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )[0]
    return s?.satisNo ?? '—'
  }, [m, satislar])
  const segmentO = useMemo(() => (m ? segmentOnerisiYerel(m) : ''), [m])

  const anomali = useMemo(() => satisAnomalileriYerel(satislar), [satislar])
  const kacan = useMemo(() => kacanFirsatYerel(deals), [deals])
  const temizlik = useMemo(
    () => veriTemizlikOnerileri(customers),
    [customers],
  )
  const odak = useMemo(
    () => temsilciGunlukOdak(gorevler, deals, satislar, temsilci),
    [gorevler, deals, satislar, temsilci],
  )

  const teklifMetin = useMemo(() => {
    if (!m) return ''
    const t = teklifler.find((x) => x.musteriId === m.id)
    return teklifGirisParagrafi(m, t?.teklifNo ?? '—')
  }, [m, teklifler])

  const satisOneriOz = useMemo(() => {
    if (!m || urunOner.length === 0 || neYap.length === 0) return ''
    return `Öncelik: ${neYap[0].baslik}. Çapraz satış için ürün: ${urunOner[0].ad} (${urunOner[0].kod}).`
  }, [m, urunOner, neYap])

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-crm-border bg-[color-mix(in_oklab,var(--color-crm-accent)_25%,var(--color-crm-surface))] p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-crm-surface text-crm-indigo shadow-inner ring-1 ring-crm-border">
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.25} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <h2 className="text-lg font-semibold text-crm-text">Sesli yardımcı (hazırlık)</h2>
              <p className="mt-0.5 text-sm text-crm-muted">
                Konuşmayı veya notları buraya düşün; ileride tek tuşla dinleme ve
                yanıt için bağlanacak. Şimdilik metin notu ve örnek soruları
                kullanabilirsiniz.
              </p>
            </div>
            <textarea
              className={`${crmInput} mt-0 min-h-[88px] resize-y`}
              value={sesNot}
              onChange={(e) => setSesNot(e.target.value)}
              placeholder="Ses kaydından not veya komut taslağı…"
            />
            <div className="flex flex-wrap gap-2">
              {[
                'Bugün hangi teslimatlar var?',
                'Açık tahsilat özeti',
                'Düşük stoklu ürünler',
              ].map((ornek) => (
                <button
                  key={ornek}
                  type="button"
                  className={crmGhostBtn}
                  onClick={() => setSesNot(ornek)}
                >
                  {ornek}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div>
        <h1 className={crmPageTitle}>Yapay zeka operatör paneli</h1>
        <p className={crmPageDesc}>
          Aşağıdaki öneriler <strong>yerel kurallar ve istatistik</strong> ile
          üretilir; harici dil modeli bağlantısı isteğe bağlıdır.{' '}
          <strong>
            Finansal tahsilat ve onay gerektiren işlemler otomatik yapılmaz;
          </strong>{' '}
          AI yalnızca özet ve öneri sunar, onay akışı sizdedir.
        </p>
      </div>

      <div className={`${crmCard} border-l-4 border-[#5c67f2] p-5`}>
        <p className="text-sm leading-relaxed text-crm-text">
          <strong>Strateji:</strong> Yenilikçi görünüm için “AI katmanı” tüm
          müşteri verisini okur; kritik işlemler (tahsilat, fiyat, onay)
          kullanıcı onayı olmadan tetiklenmez. Bu panel, sunumda güvenilir ve
          olgun ürün hikâyesini destekler.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className={crmLabel}>Müşteri seçin (kişiselleştirilmiş öneriler)</label>
          <select
            className={crmInput}
            value={musteriId}
            onChange={(e) => setMusteriId(e.target.value)}
          >
            <option value="">—</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.unvan}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={crmLabel}>Temsilci (günlük odak listesi)</label>
          <input
            className={crmInput}
            value={temsilci}
            onChange={(e) => setTemsilci(e.target.value)}
            placeholder="Ad Soyad"
          />
        </div>
      </div>

      {!m && (
        <p className="text-sm text-crm-muted">
          Müşteri seçerek risk, churn, tahsilat tahmini ve “ne yapmalıyım”
          önerilerini görün.
        </p>
      )}

      {m && (
        <div className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className={kutu}>
              <h2 className="text-base font-semibold text-crm-text">
                Müşteri risk analizi
              </h2>
              {risk && (
                <>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-[#237078]">
                    {risk.skor} / 100 · {risk.seviye}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-crm-muted">
                    {risk.maddeler.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            <div className={kutu}>
              <h2 className="text-base font-semibold text-crm-text">
                Churn / terk riski
              </h2>
              {churn && (
                <>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-amber-800">
                    {churn.skor} / 100
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-crm-muted">
                    {churn.sinyaller.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          <div className={kutu}>
            <h2 className="text-base font-semibold text-crm-text">
              Tahsilat gecikme tahmini
            </h2>
            {tahmin && (
              <p className="mt-2 text-sm leading-relaxed text-crm-muted">
                Tahmini ek süre: <strong>{tahmin.gunAraligi} iş günü</strong>.{' '}
                {tahmin.aciklama}
              </p>
            )}
          </div>

          <div className={kutu}>
            <h2 className="text-base font-semibold text-crm-text">
              Hareketlerden mesaj özeti
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-crm-muted">
              {hareketOzet}
            </p>
          </div>

          <div className={kutu}>
            <h2 className="text-base font-semibold text-crm-text">
              Bu müşteriye şimdi ne yapmalıyım?
            </h2>
            <ul className="mt-2 space-y-2">
              {neYap.map((a) => (
                <li
                  key={a.id}
                  className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-crm-border bg-[#fafbfc] px-3 py-2 text-sm"
                >
                  <div>
                    <span className="font-medium text-crm-text">{a.baslik}</span>
                    <p className="text-xs text-crm-muted">{a.neden}</p>
                  </div>
                  <Link to={a.href} className={crmLink}>
                    Git →
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={kutu}>
            <h2 className="text-base font-semibold text-crm-text">
              En uygun satış önerisi (özet)
            </h2>
            <p className="mt-2 text-sm text-crm-muted">{satisOneriOz || '—'}</p>
          </div>

          <div className={kutu}>
            <h2 className="text-base font-semibold text-crm-text">
              Müşteri tipine göre ürün önerisi
            </h2>
            <ul className="mt-2 divide-y divide-crm-border rounded-lg border border-crm-border">
              {urunOner.map((u) => (
                <li key={u.urunId} className="px-3 py-2 text-sm">
                  <span className="font-mono text-xs text-crm-muted">{u.kod}</span>{' '}
                  {u.ad}
                  <p className="text-xs text-crm-muted">{u.gerekce}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className={kutu}>
            <h2 className="text-base font-semibold text-crm-text">
              Segment önerisi
            </h2>
            <p className="mt-2 text-sm text-crm-muted">{segmentO}</p>
          </div>

          <div className={kutu}>
            <h2 className="text-base font-semibold text-crm-text">
              Satış sonrası takip önerileri
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-crm-muted">
              {sonrasi.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-crm-muted">
              Örnek metin:{' '}
              <span className="text-crm-text">
                {satisSonrasiTakipMetni(m.unvan, sonSatisNo)}
              </span>
            </p>
          </div>

          <div className={kutu}>
            <h2 className="text-base font-semibold text-crm-text">
              Teklif yazım yardımcısı (şablon)
            </h2>
            <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-[#f5f6f8] p-3 text-xs text-crm-text">
              {teklifMetin}
            </pre>
          </div>

          <div className={kutu}>
            <h2 className="text-base font-semibold text-crm-text">
              WhatsApp mesaj taslakları
            </h2>
            <div className="mt-2 space-y-2 text-sm text-crm-muted">
              <p>
                <strong className="text-crm-text">Hatırlatma:</strong>{' '}
                {whatsappTaslakUret('hatirlatma', m.unvan)}
              </p>
              <p>
                <strong className="text-crm-text">Teşekkür:</strong>{' '}
                {whatsappTaslakUret('tesekkur', m.unvan)}
              </p>
              <p>
                <strong className="text-crm-text">Ödeme:</strong>{' '}
                {whatsappTaslakUret('odeme', m.unvan)}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className={kutu}>
        <h2 className="text-base font-semibold text-crm-text">
          Kampanya metni üretimi (şablon)
        </h2>
        <p className="mt-2 text-sm text-crm-muted">
          {kampanyaMetniUret(
            'Yaz kampanyası',
            m?.segment || 'Genel müşteriler',
            'Stokları kontrol edin; WhatsApp ile iletin.',
          )}
        </p>
      </div>

      <div className={kutu}>
        <h2 className="text-base font-semibold text-crm-text">
          Belge özetleme (yerel kural)
        </h2>
        <input
          className={crmInput}
          value={belgeBaslik}
          onChange={(e) => setBelgeBaslik(e.target.value)}
          placeholder="Belge başlığı"
        />
        <textarea
          className={`${crmInput} mt-2 min-h-[100px] font-mono text-xs`}
          value={belgeGovde}
          onChange={(e) => setBelgeGovde(e.target.value)}
          placeholder="Belge metnini yapıştırın (PDF’den kopyalama vb.)"
        />
        <p className="mt-2 text-sm text-crm-muted">
          {belgeGovde.trim()
            ? belgeOzetiYerel(belgeBaslik, belgeGovde)
            : 'Metin girin; ilk cümleler özetlenir. Gelişmiş özet için LLM API bağlanabilir.'}
        </p>
      </div>

      <div className={kutu}>
        <h2 className="text-base font-semibold text-crm-text">
          Evraktan veri çıkarma
        </h2>
        <p className="mt-2 text-sm text-crm-muted">
          OCR ve otomatik ses yazısı için harici servis veya kurumsal API
          anahtarı gerekir. Ses / not alanı sayfanın üstündeki yardımcı kutusunda;
          burada yalnızca evrak gövdesi özeti kullanılır.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={kutu}>
          <h2 className="text-base font-semibold text-crm-text">
            Anomalileri yakalama
          </h2>
          {anomali.length === 0 ? (
            <p className="mt-2 text-sm text-crm-muted">Belirgin sapma yok.</p>
          ) : (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-crm-muted">
              {anomali.map((a) => (
                <li key={a.id}>{a.aciklama}</li>
              ))}
            </ul>
          )}
        </div>
        <div className={kutu}>
          <h2 className="text-base font-semibold text-crm-text">
            Kaçan fırsat tespiti
          </h2>
          {kacan.length === 0 ? (
            <p className="mt-2 text-sm text-crm-muted">
              Uzun süreli teklif aşaması fırsat yok.
            </p>
          ) : (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-crm-muted">
              {kacan.slice(0, 8).map((a) => (
                <li key={a.id}>{a.aciklama}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className={kutu}>
        <h2 className="text-base font-semibold text-crm-text">
          Otomatik veri temizleme önerileri
        </h2>
        {temizlik.length === 0 ? (
          <p className="mt-2 text-sm text-crm-muted">Öneri yok.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {temizlik.map((t) => (
              <li key={t.id}>
                <Link to={t.href} className={crmLink}>
                  {t.metin}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={kutu}>
        <h2 className="text-base font-semibold text-crm-text">
          Temsilci için günlük odak listesi
        </h2>
        {!temsilci.trim() ? (
          <p className="mt-2 text-sm text-crm-muted">
            Temsilci adını girin.
          </p>
        ) : odak.length === 0 ? (
          <p className="mt-2 text-sm text-crm-muted">
            Bu ada atanmış görev veya eşleşen kayıt bulunamadı.
          </p>
        ) : (
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-crm-muted">
            {odak.map((o, i) => (
              <li key={i}>
                <span className="font-medium text-crm-text">{o.baslik}</span>{' '}
                {o.detay}
                <Link to={o.href} className={`ml-2 ${crmLink}`}>
                  Aç
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Link to="/" className={crmGhostBtn}>
          Ana Sayfa
        </Link>
        <Link to="/ayarlar/entegrasyon" className={crmGhostBtn}>
          ERP &amp; entegrasyon
        </Link>
        <Link to="/ayarlar/bildirim-whatsapp" className={crmGhostBtn}>
          WhatsApp merkezi
        </Link>
        <Link to="/finans" className={crmPrimaryBtn}>
          Finans (onaylı akış)
        </Link>
      </div>
    </div>
  )
}
