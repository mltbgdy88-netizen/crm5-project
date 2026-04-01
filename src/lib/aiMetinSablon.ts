import type { Musteri } from '../types'

export function teklifGirisParagrafi(m: Musteri, teklifNo: string): string {
  return `Sayın ${m.unvan} yetkilileri,\n\n${teklifNo} numaralı teklifimiz, talebiniz doğrultusunda hazırlanmış olup geçerlilik ve teslimat koşulları ekteki kalemlerde özetlenmiştir. Olumlu değerlendirmeniz halinde siparişe dönüşüm ve termin planlaması için tarafınızdan onay veya geri bildirim rica ederiz.\n\nSaygılarımızla,`
}

export function kampanyaMetniUret(
  baslik: string,
  segment: string,
  cta: string,
): string {
  return `📢 ${baslik}\n\n${segment ? `Hedef kitle: ${segment}. ` : ''}${cta}\n\nBu mesaj yerel şablonla üretildi; dış LLM ile zenginleştirilebilir.`
}

export function whatsappTaslakUret(
  tur: 'hatirlatma' | 'tesekkur' | 'odeme',
  musteriAdi: string,
  ek?: string,
): string {
  const m = musteriAdi || 'Müşterimiz'
  if (tur === 'tesekkur') {
    return `Merhaba ${m}, iş birliğiniz için teşekkür ederiz. Herhangi bir ihtiyacınız olursa buradayız. ${ek ?? ''}`
  }
  if (tur === 'odeme') {
    return `Merhaba ${m}, ödeme planınızla ilgili hatırlatma: ${ek ?? 'Ekstre veya finans ekranından detay görebilirsiniz.'}`
  }
  return `Merhaba ${m}, size nasıl yardımcı olabiliriz? ${ek ?? ''}`
}

export function satisSonrasiTakipMetni(musteriAdi: string, satisNo: string): string {
  return `Merhaba ${musteriAdi}, ${satisNo} siparişiniz için teslim ve memnuniyet durumunu teyit etmek istiyoruz. Geri bildiriminiz bizim için değerli.`
}
