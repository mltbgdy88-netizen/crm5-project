# CRM 5 - Sprint Backlog + RICE + Ekran Checklist

Bu dokuman, `docs/ONAYLI_UYGULAMA_PLANI.md` icerigini uygulama seviyesine cevirir.

## 1) Sprint Backlog (Epic/Story/Task)

## Sprint 1 (Temel operasyon omurgasi - 2 hafta)

### Epic E1 - Saha + Bayi cekirdek
- Story E1-S1: Saha merkezi aksiyon kartlari
  - Task: Ziyaret ozeti karti
  - Task: Check-in/out kaydi
  - Task: Cevrimdisi taslak kuyrugu
  - Task: Ziyaret sonrasi gorev tetikleme
- Story E1-S2: Bayi kalite paneli
  - Task: A/B/C segment alanlari
  - Task: Son siparis/son ziyaret metrikleri
  - Task: Risk limiti ve tahsilat duzeni kartlari
  - Task: Uzun sure siparissiz bayi alarmi

### Epic E2 - Finans/muhasebe temel akislar
- Story E2-S1: Cari gorunum
  - Task: Anlik bakiye karti
  - Task: Musteri ekstre gorunumu
  - Task: Vadesi gecen alacak listesi
- Story E2-S2: Tahsilat otomasyonu
  - Task: Hatirlatma kurallari
  - Task: Kismi odeme kaydi
  - Task: Odeme linki olusturma
  - Task: Tahsilat sonrasi otomatik belge

### Epic E3 - Depo mini isletim sistemi (MVP)
- Story E3-S1: Depocu sade ekran
  - Task: Hazirlanacak fisler listesi
  - Task: Hazir/Bekliyor/Teslim edildi butonlari
  - Task: Fisten urune gecis
- Story E3-S2: Barkod odakli hizli araclar
  - Task: Barkodla urun bul
  - Task: Urun koduyla hizli cagir
  - Task: Tek tus stok sorgu
  - Task: Mobil barkod okut

## Sprint 2 (Entegrasyon ve otomasyon - 2 hafta)

### Epic E4 - WhatsApp operasyon katmani
- Story E4-S1: Islem tabanli mesajlar
  - Task: Stok sor/fiyat sor niyetleri
  - Task: Bakiye sor/tahsilat hatirlat
  - Task: Siparis durum ve teslimat bildirimi
  - Task: Belge ve odeme linki paylasimi
- Story E4-S2: CRM baglantisi
  - Task: Musteri zaman cizelgesine mesaj isleme
  - Task: Onay gerektiren islemler icin yetki kontrolu

### Epic E5 - Google Maps operasyon
- Story E5-S1: Harita gorunum
  - Task: Musteri/bayi harita katmanlari
  - Task: Segment renklendirme
- Story E5-S2: Rota ve check-in
  - Task: Gun ici ziyaret rotasi
  - Task: Adres dogrulama
  - Task: Geofence temel uyari

### Epic E6 - Gorev/flow orkestrasyonu
- Story E6-S1: Olay bazli gorev
  - Task: Teklif sonrasi follow-up
  - Task: Teslimat sonrasi memnuniyet gorevi
  - Task: Tahsilat gecikme alarm gorevi
- Story E6-S2: Handoff
  - Task: Saha -> yonetici
  - Task: Magaza -> yonetici onay kuyrugu
  - Task: Depo -> teslimat bildirim zinciri

## Sprint 3 (Buyume ve zeka - 2 hafta)

### Epic E7 - Sosyal ticaret merkezi
- Story E7-S1: Icerik ve kampanya
  - Task: Icerik takvimi
  - Task: Kampanya ROI paneli
- Story E7-S2: DM/Yorum -> lead/firsat
  - Task: Lead'e cevirme kurali
  - Task: Bayi adayi isaretleme
  - Task: Organik icerik -> teklif -> satis hatti

### Epic E8 - Aday musteri bulma + enrichment
- Story E8-S1: Places aday toplama
  - Task: Kategori + bolge filtreli listeleme
  - Task: Place details alanlarini cekme
  - Task: Aday skoru
- Story E8-S2: Dogrulama ve CRM'e alma
  - Task: Manuel dogrulama kuyrugu
  - Task: Duplike kontrolu
  - Task: Aday musteri karti olusturma

### Epic E9 - AI karar destek
- Story E9-S1: Satis ve tahsilat ozetleri
  - Task: Musteri mesaj ozeti
  - Task: Satis onerisi
  - Task: Tahsilat riski karti
- Story E9-S2: Operasyon oneri motoru
  - Task: Simdi kimi aramaliyim listesi
  - Task: Rota onerisi
  - Task: Stok risk ongorusu

## Sprint 4 (Kurumsal olcekleme - 2 hafta)

### Epic E10 - Guvenlik/KVKK/tenant
- Story E10-S1: Yetki ve audit
  - Task: Rol bazli izin matrisi
  - Task: Audit log merkezi
- Story E10-S2: KVKK isleme guvencesi
  - Task: Kaynak/izin/amac alanlari zorunlulugu
  - Task: Veri erisim/silme talep akislari
- Story E10-S3: Tenant ve yedek gorunurlugu
  - Task: Tenant ayar ekrani
  - Task: Yedek durum paneli
  - Task: Veri disa aktarma kontrolu

---

## 2) RICE Oncelik Tablosu (Onerilen)

Formul: **RICE = Reach x Impact x Confidence / Effort**

| Epic | Reach | Impact | Confidence | Effort | RICE | Oncelik |
|---|---:|---:|---:|---:|---:|---|
| E2 Finans/muhasebe temel | 9 | 9 | 8 | 5 | 129.6 | P1 |
| E3 Depo MVP | 8 | 9 | 8 | 5 | 115.2 | P1 |
| E1 Saha + Bayi cekirdek | 8 | 8 | 8 | 6 | 85.3 | P1 |
| E4 WhatsApp operasyon | 8 | 8 | 7 | 6 | 74.7 | P1 |
| E6 Gorev/flow | 7 | 8 | 7 | 6 | 65.3 | P2 |
| E5 Google Maps operasyon | 7 | 8 | 7 | 7 | 56.0 | P2 |
| E8 Aday musteri + enrichment | 6 | 8 | 6 | 7 | 41.1 | P2 |
| E7 Sosyal ticaret merkezi | 6 | 7 | 7 | 7 | 42.0 | P2 |
| E9 AI karar destek | 7 | 9 | 5 | 9 | 35.0 | P3 |
| E10 Guvenlik/KVKK/tenant | 5 | 10 | 8 | 10 | 40.0 | P3 (stratejik zorunlu) |

Not: E10 RICE'ta orta cikar ama kurumsal satis icin zorunlu oldugu icin stratejik oncelik olarak sabitlenir.

---

## 3) Ekran Bazli Gelistirme Checklist

## Dashboard (Karar merkezi)
- [ ] Rol bazli widget seti (yonetici/satis/depo/finans)
- [ ] Bugun yapilacaklar paneli
- [ ] Kritik alarm bandi (risk limit, kritik stok, gecikme)
- [ ] Hedef/gerceklesen kartlari
- [ ] Favori kisayol yonetimi

## Saha merkezi
- [ ] Gun ici ziyaret listesi
- [ ] Check-in/out + konum dogrulama
- [ ] Ziyaret notu + foto + sesli not
- [ ] Cevrimdisi taslak + senkron durumu
- [ ] Ziyaret sonrasi otomatik gorev

## Bayi merkezi
- [ ] Segment (A/B/C) ve aktif/pasif
- [ ] Son siparis/son ziyaret
- [ ] Risk/tahsilat disiplin kartlari
- [ ] Bayi performans karsilastirma paneli
- [ ] Kampanya katilim ve urun gami gorunumu

## Finans/muhasebe
- [ ] Anlik cari bakiye
- [ ] Ekstre ve acik hesap ozeti
- [ ] Vadesi gecen alacak listesi
- [ ] Odeme plani ve kismi odeme
- [ ] Tahsilat hatirlatma otomasyonu
- [ ] Odeme linki + belge akisi

## Depo merkezi
- [ ] Depocu sade ekran
- [ ] Hazirlanacak fisler
- [ ] Barkodla islem seti
- [ ] Lokasyon/raf "yerini goster"
- [ ] Kismi hazirlama ve eksik urun secicisi
- [ ] Sayim modu + seri/lot + hasar kaydi

## WhatsApp merkezi
- [ ] Niyet tabanli komutlar (stok/fiyat/bakiye/siparis)
- [ ] Template mesaj yonetimi
- [ ] Belge/odeme linki paylasimi
- [ ] Depo/tahsilat operasyon bildirimleri
- [ ] Mesaj -> zaman cizelgesi kaydi

## Harita merkezi (Maps)
- [ ] Bayi/musteri haritasi
- [ ] Rota optimizasyonu
- [ ] Teslimat ve tahsilat rotalari
- [ ] Segment ve yogunluk katmanlari
- [ ] Check-in + geofence uyari

## Sosyal ticaret merkezi
- [ ] Icerik takvimi
- [ ] DM/yorum kuyru gu
- [ ] Lead/firsat donusum akisi
- [ ] Kampanya ROI paneli
- [ ] Remarketing listeleri

## Aday musteri (Prospecting) merkezi
- [ ] Places aday toplama
- [ ] Kategori + bolge filtreleri
- [ ] Aday skorlama
- [ ] Manuel dogrulama kuyrugu
- [ ] CRM aday kart acilisi
- [ ] Kaynak/izin/amac audit alanlari

## Onay ve escalasyon merkezi
- [ ] Iskonto/iade/ozel fiyat/stok disi onay kuyrugu
- [ ] Magaza kritik problem escalasyonu
- [ ] Foto kanitli durum raporu
- [ ] SLA ve gecikme alarmi

## Onboarding & yardim
- [ ] Ilk kurulum sihirbazi
- [ ] Rol bazli yardim kartlari
- [ ] Demo veri yukleyici
- [ ] Sektorel ornek akislar

## Guvenlik & kurumsallik
- [ ] Kullanici-yetki matrisi
- [ ] Audit log ekrani
- [ ] KVKK surec ekranlari
- [ ] Veri disa aktarma
- [ ] Yedekleme gorunurlugu
- [ ] Tenant ayarlari

---

## Kabul Notu

Bu dokuman, kullanici tarafindan "tum oneriler kabul" karariyla olusturulan uygulama backlog'una gore hazirlanmistir.
