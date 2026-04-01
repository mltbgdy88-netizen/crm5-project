/** Onboarding modülü — zaman çizgisi ve paydaş kartları için şablon veri (API’ye bağlanınca değiştirilebilir) */

export type ZamanFazi = {
  id: string
  baslik: string
  sure: string
  odak: string[]
  cikti: string
}

export const ONBOARDING_ZAMAN_FAZLARI: ZamanFazi[] = [
  {
    id: 'gun-1',
    baslik: 'İlk gün',
    sure: '0–1 iş günü',
    odak: [
      'Hesap ve tema / logo kontrolü',
      'Ana sayfayı ve bildirimleri tanıma',
      'İlk müşteri veya örnek veri ile kartları canlandırma',
    ],
    cikti: 'Temel gezinme ve veri görünürlüğü onayı',
  },
  {
    id: 'hafta-1',
    baslik: 'İlk hafta',
    sure: '2–5 iş günü',
    odak: [
      'Teklif → sipariş → tahsilat mini akışı',
      'Rol ve yetki matrisinin gözden geçirilmesi',
      'Depo veya WhatsApp modüllerinden en az biri için pilot',
    ],
    cikti: 'Uçtan uca tek senaryo tamamlandı',
  },
  {
    id: 'gun-30',
    baslik: 'İlk 30 gün',
    sure: 'İlk ay',
    odak: [
      'Hedef / gerçekleşen ve uyarı kurallarının netleştirilmesi',
      'Entegrasyon ve belge şablonlarının üretim planı',
      'Eğitim kayıtları ve buddy geri bildirimi',
    ],
    cikti: 'Canlı kullanım için operasyonel ritim',
  },
]

export type PaydasKarti = {
  rol: string
  sorumluluk: string[]
  araclar: string
}

export const ONBOARDING_PAYDASLAR: PaydasKarti[] = [
  {
    rol: 'Yönetici',
    sorumluluk: [
      'Öncelikleri ve KPI’ları netleştirme',
      'Onay eşikleri ve risk politikalarını onaylama',
    ],
    araclar: 'Ana sayfa, SaaS & kurulum, kurumsal yönetim',
  },
  {
    rol: 'İK / People',
    sorumluluk: [
      'Rol tanımları ve eğitim takvimini koordine etme',
      'Buddy eşleştirmesi ve geri bildirim toplama',
    ],
    araclar: 'Onboarding modülü, kurumsal kullanıcı listesi',
  },
  {
    rol: 'Buddy / süper kullanıcı',
    sorumluluk: [
      'Günlük sorulara ilk yanıt, ekran paylaşımı',
      'İyi örnek kayıtların (teklif, tahsilat) oluşturulması',
    ],
    araclar: 'Teklifler, finans, depo, WhatsApp ekranları',
  },
]

export const ONBOARDING_SSS: { soru: string; cevap: string }[] = [
  {
    soru: 'Veriler nerede saklanıyor?',
    cevap:
      'Bu demo sürümünde veriler tarayıcınızda kalır. Üretimde kiracı bazlı güvenli depolama kullanılır.',
  },
  {
    soru: 'Rol değişince ana sayfa nasıl etkilenir?',
    cevap:
      'Ürün içi yönlendirme açıksa ana sayfada rolünüze uygun öneriler gösterilebilir; buradan rolü güncelleyebilirsiniz.',
  },
  {
    soru: 'Entegrasyonu ne zaman yapmalıyım?',
    cevap:
      'İlk hafta içinde pilot veri akışını doğruladıktan sonra ERP bağlantısı için entegrasyon merkezine geçin.',
  },
]
