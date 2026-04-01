import { useEffect, useState } from 'react'
import { ONBOARDING_GUNCELLENDI, onboardingOku } from '../lib/onboardingDepolama'

export function YardimPaneli({
  open,
  onClose,
  path,
}: {
  open: boolean
  onClose: () => void
  path: string
}) {
  const [onboarding, setOnboarding] = useState(() => onboardingOku())

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    const sync = () => setOnboarding(onboardingOku())
    window.addEventListener(ONBOARDING_GUNCELLENDI, sync)
    return () => window.removeEventListener(ONBOARDING_GUNCELLENDI, sync)
  }, [])

  if (!open) return null

  const ana =
    path === '/kurumsal' || path === '/ayarlar/kurumsal'
      ? {
          baslik: 'Kurumsal yönetim',
          maddeler: [
            'Kullanıcı ve roller yerel olarak saklanır; üretimde merkezi dizin ve SSO kullanılır.',
            'Modül ve işlem matrisi sunumda ölçeklenebilirlik göstergesidir.',
            'Şube ataması veri filtrelemesi için sunucu tarafı ile tamamlanır.',
            'Aktivite günlüğü demoda tarayıcıda; denetim için immutable log gerekir.',
          ],
        }

      : path === '/entegrasyon' || path === '/ayarlar/entegrasyon'
      ? {
          baslik: 'ERP ve entegrasyon',
          maddeler: [
            'Wolvox 9 ve genel ERP için köprü katmanı; stok, fiyat, cari ve belge akışları yapılandırılabilir.',
            'Parola ve API sırları üretimde güvenli kasada tutulur; tarayıcı yalnızca taslak alanları saklayabilir.',
            'Tahsilat ve fatura işlemleri CRM onay politikasına bağlı kalır.',
            'Tedarikçi, pazaryeri ve kargo için ayrı connector kayıtları genişletilebilir.',
          ],
        }

      : path === '/kvkk' || path === '/ayarlar/kvkk'
      ? {
          baslik: 'KVKK & kurumsal güven',
          maddeler: [
            'Politika metinleri ve rıza listesi bu tarayıcıda taslak olarak saklanır; üretimde merkezi politika motoru ve hukuk onayı kullanılır.',
            'Denetim ve mini log demoda yerel; canlıda değiştirilemez (WORM) ve SIEM entegrasyonu hedeflenir.',
            'Maskeleme ve hassas alan bayrakları ürün genelinde uygulanmak üzere tasarlanmıştır.',
            'Yedekleme ayrıntısı SaaS & kurulum sayfasında; KVKK ile uyumlu saklama süreleri ayrıca tanımlanır.',
            'Yurt dışı aktarım metni KVKK m.9 çerçevesinde hukuk birimi ile güncellenir.',
          ],
        }
      : path === '/belge' || path === '/ayarlar/belge'
      ? {
          baslik: 'Belge & çıktılar',
          maddeler: [
            'PDF, fiş, makbuz, teslim belgesi ve ekstre çıktıları tek merkezden yönetilir.',
            'Belge şablonları, firma logosu ve numaralandırma standartları bu akışın temelidir.',
            'E-posta ve WhatsApp gönderimleri belge durumuna yansır; teslim/ulaştı takibi yapılır.',
            'Toplu çıktı alma ve arşivleme demoda yerel kayıtlarla, üretimde merkezi arşiv ile çalışır.',
            'Fatura bağlantıları ERP entegrasyon katmanı ile eşlenir.',
          ],
        }
      : path === '/onboarding' ||
        path === '/ayarlar/yardim-onboarding'
      ? {
          baslik: 'Onboarding',
          maddeler: [
            'İlk 5 adım rehberi aktivasyon süresini kısaltır; yöneticinin ilk hafta kontrol listesidir.',
            'Sol menüden Onboarding modülüne giderek checklist, roller ve kaynaklara ulaşırsınız; ürün içi yönlendirme açıksa ana sayfada bağlamsal öneriler gösterilebilir.',
            'Rol bazlı eğitim akışları (temsilci/depocu/muhasebe) farklı onboarding ihtiyaçlarını kapsar.',
            'Örnek veri seti ve demo senaryoları satıştan operasyona uçtan uca kullanım gösterir.',
            'Kurulum kılavuzu, yardım merkezi ve eğitim videoları dış kaynak bağlantılarıyla erişilir.',
          ],
        }
      : path.startsWith('/kesfet')
      ? {
          baslik: 'Modül haritası',
          maddeler: [
            'Sol menüden modül gruplarına veya Tüm Modüller’e giderek kartlar üzerinden sayfalara ulaşırsınız.',
            'Durum rozetleri (aktif, geliştirme, demo) kayıt meta verisidir; yetkilendirme ayrı katmanda uygulanır.',
            'Route’u olmayan maddeler güvenli bilgi ekranına yönlendirilir; hata üretmez.',
            'Ctrl+K ile hızlı aramadan doğrudan modül yollarına gidebilirsiniz.',
          ],
        }
      : path === '/pazarlama'
      ? {
          baslik: 'Pazarlama & müşteri bağlılığı',
          maddeler: [
            'Kampanya segmentasyonu ile doğru müşteri grubuna doğru teklif akışı kurgulanır.',
            'Toplu WhatsApp ve e-posta kampanyaları tek merkezden planlanır.',
            'Terk teklif ve inaktif müşteri listeleri geri kazanım için önceliklendirilir.',
            'Çapraz satış ve üst paket önerileri tekrar satış oranını artırmayı hedefler.',
            'Memnuniyet anketi ve referans isteme akışı satış sonrası bağlılığı güçlendirir.',
          ],
        }
      : path === '/sektor'
      ? {
          baslik: 'Dikey sektör paketleri',
          maddeler: [
            'Yapı, mobilya, elektrik, tarım, yedek parça ve medikal için paketlenmiş omurga anlatılır.',
            'Tedarikçi-bayi-müşteri üçgeni ve proje bazlı satış investor story içinde yer alır.',
            'Emanet katalog ve stok yoğun akışlar sektöre göre vurgulanır.',
            'Sipariş, teslim ve tahsilat zinciri tüm dikeylerde aynı çekirdek üzerine oturur.',
            'ERP entegrasyonu ile sektöre özel katalog ve fiyat katmanları senkronlanır.',
          ],
        }
      : path === '/perakende'
      ? {
          baslik: 'Mağaza & perakende deneyimi',
          maddeler: [
            'Hedef kasadan çok mağaza içi yolculuğun dijitalleştirilmesi: hazır sepet, teklif ve takip.',
            'Tablet modu, QR ürün kartı ve karşılaştırma danışma hızını artırır.',
            'Mağaza hedefi, dönüşüm ve yoğun saat metrikleri şube performansını görünür kılar.',
            'Personel bazlı kapanış ve iade nedeni analizi operasyon kalitesini ölçer.',
            'Online stok, mağaza teslimatı ve ERP ile birleşik kanal mantığı (Shopify POS dersi) kritiktir.',
          ],
        }
      : path === '/eticaret'
      ? {
          baslik: 'E-ticaret & veri merkezi',
          maddeler: [
            'Web siparişleri CRM’e düşürüldüğünde müşteri ve satış tek kartta birleşir.',
            'Mağaza ve web stok senkronu, click & collect ve mağazadan teslim tek operasyon gerçekliği gerektirir.',
            'Sepet terk ve tekrar satın alma akışları pazarlama ve WhatsApp ile tamamlanır.',
            'Kargo ve ödeme sağlayıcı entegrasyonları entegrasyon katmanında webhook ile bağlanır.',
            'Yaşam döngüsü, VIP ve tavsiye motoru CRM’i sipariş sonrası büyüme aracına çevirir.',
          ],
        }
      : path === '/saha'
      ? {
          baslik: 'Pazarlamacı saha süreci',
          maddeler: [
            'Saha ekranı ziyaret planı, rota ve gün içi listeyi tek çatıda özetler; satış verisi çoğunlukla burada doğar.',
            'Check-in/out, konum doğrulama ve ziyaret notları CRM aktivite ve müşteri kartına bağlanır.',
            'Çevrimdışı taslak ve ağ gelince senkron için çakışma çözümü üretimde kuyruk katmanı gerektirir.',
            'Google Maps Platform (Routes, Route Optimization, Places, Geocoding) rota ve adres senaryolarında kullanılır; API anahtarı Entegrasyon merkezinde yönetilir.',
            'Görevler, tahsilat, fırsatlar ve satış arşivi modülleri sahadan tetiklenen akışlarla bağlantılıdır.',
          ],
        }
      : path === '/bayi'
      ? {
          baslik: 'Bayi yönetimi ve analiz',
          maddeler: [
            'Bayi kartı ve segment, bölge ataması ve kota/kredi müşteri ve finans kayıtlarıyla eşlenir.',
            'Ekstre, vade ve tahsilat performansı aynı dağıtım gerçekliğinde raporlanır; depo SLA ile teslim süreleri kıyaslanır.',
            'Hedef, prim ve kampanya fiyat listesi satış hedefleri ile pazarlama omurgasına bağlanır.',
            'Ürün karması ve karşılaştırmalı KPI, satış arşivi ve stok/iade verisiyle zenginleşir.',
            'Saha sürecinden gelen yeni bayi adayları ve sıcak potansiyeller bu merkezin giriş noktalarıdır.',
          ],
        }
      : path === '/saas' || path.startsWith('/ayarlar/saas-kurulum')
      ? {
          baslik: 'SaaS & kurulum',
          maddeler: [
            'Çok kiracılı mimari, plan ve paket modülleri sunumda strateji tablosuyla özetlenir; üretimde ayrı kiracı kimliği ve API anahtarı kullanılır.',
            'Dedicated veritabanı ve tam izolasyon üst planlarda; demo yerel depoda tek kiracı simülasyonu.',
            'JSON dışa / içe aktarma bu tarayıcıda yedek ve taşıma için; üretimde zamanlanmış yedek ve bölgesel replikasyon.',
            'İlk kurulum sihirbazı tema, logo, belge ve WhatsApp bağlantıları için taslak alanlar sunar.',
            'Kotalar ve deneme süresi plana göre; gerçek faturalama ödeme sağlayıcısı ile entegre edilir.',
          ],
        }
      : path === '/project-meter'
      ? {
          baslik: 'Proje ölçer / iş akış metresi',
          maddeler: [
            'Bu ekran iç ekipte proje ivmesini tek bakışta izlemek için geçici bir yönetim katmanıdır.',
            'Tamamlanma yüzdesi ağırlık bazlı hesaplanır; küçük işlerle büyük işlerin etkisi ayrıştırılır.',
            'Cursor ve harici alanlar ayrı ölçülür; ürün içi gelişim ile dış bağımlılıklar dengeli görünür.',
            'Kategori ilerleme ve kritik 5 iş listesi sprint planlamasında öncelik netliği sağlar.',
            'Veri katmanı UI’dan ayrıdır; API entegrasyonuna geçiş için yapı hazırdır.',
          ],
        }
      : path === '/yapay-zeka'
      ? {
          baslik: 'Yapay zeka katmanı',
          maddeler: [
            'Yerel motor: risk, churn ve öneriler tarayıcıda hesaplanır; veri dışarı çıkmaz.',
            'Harici LLM (OpenAI vb.) bağlandığında metin üretimi ve gelişmiş özetleme zenginleşir.',
            'Tahsilat ve finans işlemleri yine onay akışında kalır; AI sadece öneri ve özet sunar.',
            'Ses ve evrak için kurumsal API veya tarayıcı izinleri ayrıca yapılandırılır.',
          ],
        }
      : path === '/' || path === ''
      ? {
          baslik: 'Ana Sayfa',
          maddeler: [
            'Bu ekran uygulamanın giriş noktasıdır; içerik sonraki sürümlerde genişletilebilir.',
            'Sol menüden modüllere veya «Tüm Modüller» haritasından diğer sayfalara geçebilirsiniz.',
            'Ctrl+K: hızlı arama ve sayfa geçişleri.',
          ],
        }
      : {
          baslik: 'Yardım',
          maddeler: [
            'Veriler bu tarayıcıda yerel olarak saklanır; yedek için dışa aktarma özellikleri modüllerde kullanılabilir.',
            'Giriş için / (Ana Sayfa) adresine dönün.',
            'Terim sorularınız için modül ekranlarındaki başlık altı açıklamalara bakın.',
          ],
        }

  const dinamikIpuclari = onboarding.tooltipAcik
    ? [
        onboarding.urunIciYonlendirmeAcik
          ? 'Ürün içi yönlendirme aktif: adım adım öneriler Onboarding merkezindeki role göre görünür.'
          : 'Ürün içi yönlendirme kapalı: kullanıcılar kendi akışını manuel ilerletir.',
      ]
    : ['Tooltip kapalı: sade arayüz modunda yalnızca temel yardım maddeleri gösterilir.']

  return (
    <div className="fixed inset-0 z-[90] flex justify-end bg-[#323338]/25">
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Kapat"
        onClick={onClose}
      />
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#e6e9ef] bg-white shadow-2xl"
        aria-labelledby="yardim-baslik"
      >
        <div className="flex items-center justify-between border-b border-[#e6e9ef] px-5 py-4">
          <h2 id="yardim-baslik" className="text-lg font-semibold text-[#323338]">
            {ana.baslik}
          </h2>
          <button
            type="button"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#676879] hover:bg-[#f5f6f8]"
            onClick={onClose}
          >
            Kapat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <p className="text-sm leading-relaxed text-[#676879]">
            Sunum mesajı: <strong className="text-[#323338]">“Sadece kayıt tutmuyor, karar verdiriyor.”</strong>{' '}
            Bu panel; risk, nakit, stok ve huni metriklerini aynı yerde toplayarak nereye
            müdahale edeceğinizi gösterir.
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[#323338]">
            {[...ana.maddeler, ...dinamikIpuclari].map((m, i) => (
              <li key={i} className="leading-relaxed">
                {m}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}
