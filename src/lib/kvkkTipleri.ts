/**
 * §15 KVKK, güvenlik ve kurumsal güven — yatırımcı / ürün dili.
 * Yerel demo: tarayıcı; üretimde merkezi politika motoru ve immutable log.
 */

export type AcikRizaKaydi = {
  id: string
  konu: string
  tarih: string
  kanal: string
  durum: 'aktif' | 'iptal'
}

export type KvkkDurum = {
  veriSaklamaOzeti: string
  saklamaSuresiYil: number
  veriSilmePolitikasi: string
  veriAktarimYonetimi: string
  yurtDisiAktarimPlani: string
  aktarimIcinAcikRizaZorunlu: boolean
  rizaKayitlari: AcikRizaKaydi[]
  maskelemeEtkin: boolean
  hassasAlanKontrolu: boolean
  disaAktarDenetimKaydi: boolean
  softDeleteIzlenebilir: boolean
  yetkiBazliErisimNotu: string
  tenantVeriAyrimiNotu: string
  apiGuvenlikOzeti: string
  yedekGorunurlukNotu: string
}

/** Sunum: madde → üründe karşılığı */
export const STRATEJI_KV15_KAPSAM: { madde: string; urunKonumu: string }[] = [
  { madde: 'KVKK uyum modülü', urunKonumu: 'Bu merkez + politika alanları (üretimde kayıtlı şablonlar)' },
  { madde: 'Veri saklama politikaları', urunKonumu: 'Saklama özeti ve süre (yıl)' },
  { madde: 'Veri silme politikaları', urunKonumu: 'Silme / anonimleştirme metni' },
  { madde: 'Veri aktarım yönetimi', urunKonumu: 'Aktarım kuralları + onay bayrağı' },
  { madde: 'Açık rıza kayıtları', urunKonumu: 'Rıza listesi (demo satırlar)' },
  { madde: 'Log kayıtları', urunKonumu: 'Denetim + mini sistem log (yerel)' },
  { madde: 'Mini sistem logları', urunKonumu: 'Son olaylar — üretimde WORM / SIEM' },
  { madde: 'Audit trail', urunKonumu: 'İşlem zaman çizelgesi örneği' },
  { madde: 'Kullanıcı işlem geçmişi', urunKonumu: 'Kullanıcı bazlı özet (demo)' },
  { madde: 'Yedekleme durumu', urunKonumu: 'SaaS merkezi ile bağlantı + not alanı' },
  { madde: 'Yetki bazlı veri erişimi', urunKonumu: 'Kurumsal roller ile birlikte (not)' },
  { madde: 'Maskeleme', urunKonumu: 'Liste / detay maskeleme anahtarı' },
  { madde: 'Hassas veri alan kontrolü', urunKonumu: 'TC, IBAN vb. işaretleme (demo bayrak)' },
  { madde: 'Veri dışa aktarma denetimi', urunKonumu: 'Dışa aktarım olayının loglanması' },
  { madde: 'Tenant bazlı veri ayrımı', urunKonumu: 'SaaS kiracı modeli ile uyumlu not' },
  { madde: 'Güvenli API erişimi', urunKonumu: 'OAuth2, anahtar rotasyonu, rate limit özeti' },
  { madde: 'Silinen kayıtların izlenebilirliği', urunKonumu: 'Soft delete + silinme günlüğü (demo)' },
  { madde: 'Yurt dışı veri aktarımı planı', urunKonumu: 'Ayrı metin alanı (Böl. 9 vb.)' },
]
