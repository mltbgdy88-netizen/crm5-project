# Smoke test — kritik akış listesi

Uçtan uca hızlı doğrulama ve demo provası için. Her maddeyi sırayla işaretleyin (`[ ]` → `[x]`).

**Ön koşul:** Uygulama açık; gerekirse önce **Ayarlar** (`/ayarlar`) → yedek alın.

---

## 1. Müşteri ve ürün

- [ ] **Müşteri oluştur** — **Müşteriler** (`/musteriler`) → yeni kayıt, ünvan ve zorunlu alanlar → kaydet.
- [ ] **Ürün oluştur** — **Ürünler** (`/urunler`) → yeni ürün, kod/ad/birim ve liste fiyatı → kaydet.

## 2. Satış ve tahsilat

- [ ] **Hızlı satış yap** — **Hızlı satış** (`/hizli-satis`) → müşteri ve ürün seç → miktar/fiyat → fişi tamamla.
- [ ] **Opsiyonel tahsilat al** — Aynı ekran (`/hizli-satis`) veya **Finans** (`/finans`) üzerinden tahsilat; yoksa atla, not düş.
- [ ] **Satış arşivinde kontrol et** — **Satış arşivi** (`/satis-arsivi`) → yeni fiş, tutar ve müşteri doğru mu.
- [ ] **Finans ekranında bakiye kontrol et** — **Finans** (`/finans`); gerekirse **ekstre** (`/finans/ekstre/<musteriId>`) → açık bakiye tutarlı mı.

## 3. Depo, teslim, stok

- [ ] **Depo iş emrini kontrol et** — **Depo paneli** (`/depo`) → satışa bağlı iş emri ve durum.
- [ ] **Teslim et** — **Depo iş emri detayı** (`/depo/<id>`) → teslim akışını ekrandaki adımlarla tamamla.
- [ ] **Stok düşümünü kontrol et** — **Ürünler** (`/urunler`) → ilgili ürün stok miktarı beklentiyle uyumlu mu.

## 4. WhatsApp ve Sesli Asistan

- [ ] **WhatsApp sipariş talebi onayla** — **WhatsApp siparişleri** (`/whatsapp-siparisler`) → talep **detay** (`/whatsapp-siparisler/<id>`) → onayla/reddet → satış/kuyruk sonucunu doğrula.
- [ ] **Sesli Asistan — stok** — **Sesli asistan** (`/sesli-asistan`) → örnek chip veya `stok: …` ile cevap al.
- [ ] **Sesli Asistan — cari** — Aynı ekran (`/sesli-asistan`) → `bakiye: …` veya `… bakiyesi` ile özet al.

---

## Demo ipucu

Sıfırdan anlatım için bu sırayı takip edin; ara adımlarda hata veya boş liste çıkarsa not alıp CHECKLIST.md ile eşleştirin.
