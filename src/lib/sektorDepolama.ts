import type { SektorOmurgaDurum } from './sektorTipleri'

const KEY = 'crm5-sektor-dikey-v1'

export const SEKTOR_GUNCELLENDI = 'sektor-dikey-guncellendi'

export function sektorOmurgaVarsayilan(): SektorOmurgaDurum {
  return {
    oneCikanDikeyId: 'karma',
    tedarikciBayiMusteriNotu:
      'Tedarikçi fiyat ve kota, bayi marjı, uç müşteri fiyatı üçgeni; ERP köprüsü ile senkron.',
    emanetKatalogNotu:
      'Emanet stok ve konsinye katalog kalemleri ayrı etiketlenir; teslim ve faturalama politikası ile bağlanır.',
    projeBazliSatisNotu:
      'Teklif ve siparişler proje koduna bağlanır; revizyon ve fazlar üretimde proje modülünde takip edilir.',
    siparisTeslimTahsilatNotu:
      'Sipariş onayı → depo iş emri / sevk → teslim onayı → tahsilat vadesi tek görünümde özetlenir.',
  }
}

export function sektorOmurgaOku(): SektorOmurgaDurum {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return sektorOmurgaVarsayilan()
    const p = JSON.parse(raw) as Partial<SektorOmurgaDurum>
    return { ...sektorOmurgaVarsayilan(), ...p }
  } catch {
    return sektorOmurgaVarsayilan()
  }
}

export function sektorOmurgaYaz(d: SektorOmurgaDurum): void {
  localStorage.setItem(KEY, JSON.stringify(d))
  window.dispatchEvent(new Event(SEKTOR_GUNCELLENDI))
}
