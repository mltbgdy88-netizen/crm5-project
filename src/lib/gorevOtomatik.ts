import type { CrmData, DepoIsEmri, Gorev, Teklif } from '../types'
import { gorevAcik, gunBaslangicUtc, isoSadeceGun } from './gorevYardim'

function gunEkle(baz: Date, gun: number): string {
  const x = new Date(baz)
  x.setUTCDate(x.getUTCDate() + gun)
  return x.toISOString().slice(0, 10)
}

function bosGorevIskelet(
  newId: () => string,
  now: string,
  partial: Pick<
    Gorev,
    | 'baslik'
    | 'aciklama'
    | 'atananKisi'
    | 'olusturanKisi'
    | 'oncelik'
    | 'tur'
    | 'sonTarih'
    | 'hatirlatmaTarihi'
    | 'musteriId'
    | 'satisId'
    | 'teklifId'
    | 'depoIsEmriId'
    | 'tahsilatId'
    | 'checkpointEtiket'
    | 'checkpointSira'
    | 'checkpointToplam'
  >,
): Gorev {
  return {
    id: newId(),
    baslik: partial.baslik,
    aciklama: partial.aciklama,
    atananKisi: partial.atananKisi,
    olusturanKisi: partial.olusturanKisi,
    oncelik: partial.oncelik,
    durum: 'bekliyor',
    sonTarih: partial.sonTarih,
    hatirlatmaTarihi: partial.hatirlatmaTarihi,
    tur: partial.tur,
    musteriId: partial.musteriId,
    satisId: partial.satisId,
    teklifId: partial.teklifId,
    depoIsEmriId: partial.depoIsEmriId,
    tahsilatId: partial.tahsilatId,
    checkpointEtiket: partial.checkpointEtiket,
    checkpointSira: partial.checkpointSira,
    checkpointToplam: partial.checkpointToplam,
    tamamlanmaTarihi: null,
    createdAt: now,
    updatedAt: now,
    ekipNotlari: [],
  }
}

export function uygulaVadeGecikmeGorevleri(
  d: CrmData,
  newId: () => string,
  now: string,
): Gorev[] {
  if (!d.gorevAyar?.vadeGecikmeOtomatik) return []
  const bugun = gunBaslangicUtc(new Date())
  const eklenecek: Gorev[] = []
  for (const s of d.satislar) {
    if (s.odemeDurumu === 'tamam') continue
    const vade = gunBaslangicUtc(s.vadeTarihi)
    if (vade >= bugun) continue
    const varMi = d.gorevler.some(
      (g) =>
        gorevAcik(g) &&
        g.satisId === s.id &&
        g.tur === 'otomatik_vade',
    )
    if (varMi) continue
    const m = d.customers.find((c) => c.id === s.musteriId)
    eklenecek.push(
      bosGorevIskelet(newId, now, {
        baslik: `Tahsilat takibi — vade geçti (${s.satisNo})`,
        aciklama: `Müşteri: ${m?.unvan ?? '—'}. Vade: ${isoSadeceGun(s.vadeTarihi)}. Açık ödeme hatırlatması.`,
        atananKisi: '',
        olusturanKisi: 'Sistem',
        oncelik: 'yuksek',
        tur: 'otomatik_vade',
        sonTarih: isoSadeceGun(now),
        hatirlatmaTarihi: isoSadeceGun(now),
        musteriId: s.musteriId,
        satisId: s.id,
        teklifId: null,
        depoIsEmriId: null,
        tahsilatId: null,
        checkpointEtiket: 'Tahsilat',
        checkpointSira: 1,
        checkpointToplam: 3,
      }),
    )
  }
  return eklenecek
}

export function teklifTakipGoreviOlustur(
  d: CrmData,
  teklif: Teklif,
  oncekiDurum: string | undefined,
  yeniDurum: string,
  newId: () => string,
  now: string,
): Gorev | null {
  const gun = d.gorevAyar?.teklifSonrasiAramaGun ?? -1
  if (gun < 0) return null
  if (yeniDurum !== 'gonderildi' && yeniDurum !== 'onaylandi') return null
  if (oncekiDurum === yeniDurum) return null
  const varMi = d.gorevler.some(
    (g) =>
      gorevAcik(g) &&
      g.teklifId === teklif.id &&
      g.tur === 'teklif_takip',
  )
  if (varMi) return null
  const m = d.customers.find((c) => c.id === teklif.musteriId)
  const son = gunEkle(new Date(), gun)
  return bosGorevIskelet(newId, now, {
    baslik: `Teklif takip araması — ${teklif.teklifNo}`,
    aciklama: `Müşteri: ${m?.unvan ?? '—'}. Teklif durumu: ${yeniDurum}. Geri arama planlayın.`,
    atananKisi: teklif.saticiAdi || '',
    olusturanKisi: 'Sistem',
    oncelik: 'normal',
    tur: 'teklif_takip',
    sonTarih: son,
    hatirlatmaTarihi: son,
    musteriId: teklif.musteriId,
    satisId: null,
    teklifId: teklif.id,
    depoIsEmriId: null,
    tahsilatId: null,
    checkpointEtiket: 'Arama',
    checkpointSira: 1,
    checkpointToplam: 2,
  })
}

export function memnuniyetGoreviOlustur(
  d: CrmData,
  emir: DepoIsEmri,
  newId: () => string,
  now: string,
): Gorev | null {
  const gun = d.gorevAyar?.teslimSonrasiMemnuniyetGun ?? -1
  if (gun < 0) return null
  const varMi = d.gorevler.some(
    (g) =>
      gorevAcik(g) &&
      g.depoIsEmriId === emir.id &&
      g.tur === 'memnuniyet',
  )
  if (varMi) return null
  const m = d.customers.find((c) => c.id === emir.musteriId)
  const son = gunEkle(new Date(), gun)
  return bosGorevIskelet(newId, now, {
    baslik: `Memnuniyet araması — ${emir.teslimFisNo || emir.depoFisNo}`,
    aciklama: `Teslim tamamlandı. Müşteri: ${m?.unvan ?? '—'}. Kısa memnuniyet anketi / araması.`,
    atananKisi: '',
    olusturanKisi: 'Sistem',
    oncelik: 'normal',
    tur: 'memnuniyet',
    sonTarih: son,
    hatirlatmaTarihi: son,
    musteriId: emir.musteriId,
    satisId: emir.satisId,
    teklifId: null,
    depoIsEmriId: emir.id,
    tahsilatId: null,
    checkpointEtiket: 'Memnuniyet',
    checkpointSira: 1,
    checkpointToplam: 2,
  })
}
