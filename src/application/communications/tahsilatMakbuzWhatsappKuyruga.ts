import type { CrmData, TahsilatFisi } from '../../types'
import {
  musteriWhatsappTelefon,
  whatsappMesajKisalt,
  whatsappSablonDoldur,
} from '../../lib/whatsappLink'
import { whatsappKuyrugaEkleData } from './whatsappActions'

/** Şablon yok veya boş govde: kısa, güvenli metin */
function varsayilanTahsilatMakbuzMetni(vars: {
  musteri: string
  tutar: string
  belge: string
}): string {
  return `Merhaba ${vars.musteri}, ${vars.tutar} tutarındaki tahsilatınız için makbuz numaranız: ${vars.belge}. Teşekkür ederiz.`
}

/**
 * Onaylı tahsilat sonrası otomasyon: ayar açıksa, telefon varsa, kuyruğa makbuz mesajı ekler.
 * Finans matematiği / makbuz yazdırma ile ilgilenmez.
 */
export function tahsilatMakbuzKuyrugaEkleIfEligible(
  d: CrmData,
  tahsilat: TahsilatFisi,
  createId: () => string,
  nowIso: string,
): CrmData {
  if (!d.whatsappOtomasyon.tahsilatSonrasiMakbuzKuyruga) return d
  if (tahsilat.onayDurumu !== 'onaylandi') return d

  const m = d.customers.find((c) => c.id === tahsilat.musteriId)
  if (!m) return d

  const hedefTelefon = musteriWhatsappTelefon(m).trim()
  if (!hedefTelefon) return d

  const sablon = d.whatsappSablonlar
    .filter((s) => s.tur === 'tahsilat_makbuz' && s.aktif && s.govde.trim())
    .sort((a, b) => a.sira - b.sira)[0]

  const tutarStr = `${tahsilat.tutar.toLocaleString('tr-TR')} ₺`
  const belgeStr = tahsilat.makbuzNo || tahsilat.fisNo
  const vars = {
    musteri: m.unvan,
    tutar: tutarStr,
    belge: belgeStr,
    link: tahsilat.yonlendirmeUrl || '',
    temsilci: tahsilat.temsilciAdi || '',
  }

  const hamMetin = sablon
    ? whatsappSablonDoldur(sablon.govde, vars)
    : varsayilanTahsilatMakbuzMetni(vars)
  const metin = whatsappMesajKisalt(hamMetin)

  return whatsappKuyrugaEkleData(
    d,
    {
      musteriId: tahsilat.musteriId,
      hedefTelefon,
      tur: 'tahsilat_makbuz',
      metin,
      kaynak: 'otomasyon',
    },
    createId,
    nowIso,
  ).data
}
