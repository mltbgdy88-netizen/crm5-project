# CRM 5 — WhatsApp köprüsü (`whatsapp-web.js`)

Satış sunumunda **§7 WhatsApp tabanlı iletişim** başlığını destekleyen ayrı bir Node.js süreci. Tarayıcıdaki CRM mesaj **şablonlarını** ve **kuyruğunu** yönetir; gerçek gönderim için bu servis (veya Meta WhatsApp Business API) kullanılır.

## Ne yapar?

- `whatsapp-web.js` ile WhatsApp Web oturumu (ilk çalıştırmada **terminalde QR kod**).
- Oturum klasörü: `whatsapp-bridge/.wwebjs_auth/`
- Yerel HTTP API:
  - `GET /health` — süreç ayakta mı, oturum hazır mı
  - `POST /send` — mesaj gönder (JSON: `{ "to": "905551112233", "message": "..." }`)

## Güvenlik

Varsayılan token: `dev-token-crm5`. Üretimde mutlaka değiştirin:

```bash
set WA_BRIDGE_TOKEN=güçlü-gizli-değer
set WA_BRIDGE_PORT=37523
npm start
```

İstek başlığı: `Authorization: Bearer <token>`

## Kurulum

```bash
cd whatsapp-bridge
npm install
npm start
```

Terminalde QR kod çıkar; telefonunuzdan WhatsApp → Bağlı cihazlar ile taratın.

## CRM ile ilişki

Web CRM (`/whatsapp`) şu an mesajları tarayıcıda **kuyrukta** tutar ve `wa.me` ile manuel paylaşım sağlar. Bir sonraki entegrasyon adımı:

1. Kuyruk kayıtlarını bu servise `POST /send` ile iletmek, veya
2. Küçük bir senkron servisi ile `localStorage` / backend üzerinden paylaşmak.

Bu yapı sunumda **altyapının kurulu** olduğunu ve modüllerin **yol haritasında** netleştiğini göstermek için tasarlandı.
