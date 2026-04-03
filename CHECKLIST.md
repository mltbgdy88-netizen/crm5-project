# Release / kullanıma hazır checklist

Geliştirme ilerlemesini ve canlıya çıkmadan önce yapılacakları takip etmek için. Maddeleri tamamladıkça `[ ]` → `[x]` yapın.

---

## Kritik

- [ ] Kullanıcıya verinin tarayıcıda/lokal olduğu ve temizlenince kaybolabileceği net şekilde iletiliyor
- [ ] Yedek / dışa aktarma yolu görünür ve bir kez uçtan uca test edildi
- [ ] Smoke akış: kurulum → müşteri → ürün → satış → tahsilat → ekstre/bakiye tutarlı
- [ ] WhatsApp: liste → detay → onay veya red (köprü kapalıyken anlaşılır hata/uyarı)
- [ ] Finans: satış, onaylı tahsilat ve açık bakiye gösterimleri çelişmiyor
- [ ] Depo: iş emri oluşumu ve durumlar (bekleyen/hazır/yolda) ekranlarla uyumlu
- [ ] Ödeme yönlendirme (`/odemeler/...`): geçerli ve geçersiz id senaryoları test edildi
- [ ] `npm run build` yeşil; production `preview` ile ana sayfalar tıklanarak doğrulandı

## Önemli

- [ ] Sık kullanılan listelerde boş durum: kısa açıklama + sonraki adım (CTA veya link)
- [ ] Formlar: zorunlu alan ve geçersiz girişte anlaşılır Türkçe geri bildirim
- [ ] Rol/yetki: menü dışı modüle doğrudan URL ile gidildiğinde beklenen davranış (engel/yönlendirme) tutarlı
- [ ] Ayarlar (firma, WhatsApp, entegrasyon): kayıt sonrası geri bildirim ve sayfa yenilemede kalıcılık kontrolü
- [ ] İçe/dışa aktarma varsa: hatalı dosyada anlaşılır mesaj; başarıda özet (ör. kayıt sayısı)
- [ ] Sesli Asistan: stok / cari / satış / teslim örnek cümleleri ve karşılama metni güncel
- [ ] Hata yüzeyi: ağ/köprü yok, bulunamayan kayıt, boş arama — kullanıcıya mesaj, sessiz kırılma yok
- [ ] Demo: sıfır veriyle akış mümkün mü; değilse örnek veri veya “demo doldur” / kurulum adımları hazır

## Sonra yapılabilir

- [ ] Dashboard/rapor: ek KPI veya dönem karşılaştırma ihtiyacına göre genişletme
- [ ] Büyük JS chunk (ör. xlsx): lazy load veya code-split ile ilk yükleme iyileştirmesi
- [ ] Otomatik test: smoke için birkaç kritik akış (birim veya E2E)
- [ ] Çok sekme / aynı veri eşzamanlılığı: kullanıcıya kısa not veya sınırlama
- [ ] Erişilebilirlik ve klavye ile gezinme iyileştirmeleri

---

## Elle test — öncelikli ekranlar

İlk demodan önce en az bir kez tıklanarak doğrulanması faydalı sayfalar:

- [ ] Ana sayfa
- [ ] Müşteri listesi + detay (+ ekstre linki)
- [ ] Ürünler
- [ ] Teklif / satış akışı (satışa dönüş veya hızlı satış)
- [ ] Hızlı satış (tamamlama, varsa depo/tahsilat)
- [ ] Satış arşivi
- [ ] Finans + müşteri ekstresi
- [ ] Depo paneli + iş emri detayı
- [ ] WhatsApp siparişleri + detay
- [ ] Ayarlar (hub + firma / WhatsApp / entegrasyon)
- [ ] Onboarding veya kurulum sihirbazı
- [ ] Sesli asistan
