import { tutarFormatla } from './format'
import {
  TAHSILAT_KANAL_LABEL,
  type Musteri,
  type TahsilatFisi,
  type TahsilatKanali,
} from '../types'

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function tahsilatOzetPlainText(p: {
  bugun: TahsilatFisi[]
  hafta: TahsilatFisi[]
  musteriler: Musteri[]
  tarihEtiket: string
}): string {
  const map = new Map(p.musteriler.map((m) => [m.id, m.unvan]))
  const bugunToplam = p.bugun.reduce((a, t) => a + t.tutar, 0)
  const haftaToplam = p.hafta.reduce((a, t) => a + t.tutar, 0)
  const lines: string[] = [
    `CRM — Tahsilat özeti (${p.tarihEtiket})`,
    '',
    `Bugün (onaylı): ${tutarFormatla(bugunToplam)} · ${p.bugun.length} kayıt`,
    `Son 7 gün (onaylı): ${tutarFormatla(haftaToplam)} · ${p.hafta.length} kayıt`,
  ]
  if (p.bugun.length > 0) {
    lines.push('', 'Bugünkü kalemler:')
    for (const t of [...p.bugun].sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )) {
      const mAd = map.get(t.musteriId) ?? '—'
      lines.push(
        `· ${t.fisNo} · ${mAd} · ${tutarFormatla(t.tutar)} · ${TAHSILAT_KANAL_LABEL[t.kanal]}`,
      )
    }
  }
  const kanal = new Map<TahsilatKanali, number>()
  for (const t of p.hafta) {
    kanal.set(t.kanal, (kanal.get(t.kanal) ?? 0) + t.tutar)
  }
  const kanalSirali = [...kanal.entries()].sort((a, b) => b[1] - a[1])
  if (kanalSirali.length > 0) {
    lines.push('', 'Son 7 gün — kanal:')
    for (const [k, v] of kanalSirali) {
      lines.push(`· ${TAHSILAT_KANAL_LABEL[k]}: ${tutarFormatla(v)}`)
    }
  }
  lines.push('', '—', 'Yerel CRM çıktısı; veri bu tarayıcıda tutulur.')
  return lines.join('\n')
}

export function tahsilatOzetMailtoAc(subject: string, body: string): void {
  const q = (s: string) => encodeURIComponent(s)
  window.location.href = `mailto:?subject=${q(subject)}&body=${q(body)}`
}

export function tahsilatOzetYazdirPenceresi(p: {
  bugun: TahsilatFisi[]
  hafta: TahsilatFisi[]
  musteriler: Musteri[]
  tarihEtiket: string
}): void {
  const map = new Map(p.musteriler.map((m) => [m.id, m.unvan]))
  const bugunToplam = p.bugun.reduce((a, t) => a + t.tutar, 0)
  const haftaToplam = p.hafta.reduce((a, t) => a + t.tutar, 0)
  const kanal = new Map<TahsilatKanali, number>()
  for (const t of p.hafta) {
    kanal.set(t.kanal, (kanal.get(t.kanal) ?? 0) + t.tutar)
  }
  const kanalRows = [...kanal.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(
      ([k, v]) =>
        `<tr><td>${esc(TAHSILAT_KANAL_LABEL[k])}</td><td style="text-align:right">${esc(tutarFormatla(v))}</td></tr>`,
    )
    .join('')
  const bugunRows = [...p.bugun]
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )
    .map(
      (t) =>
        `<tr><td>${esc(t.fisNo)}</td><td>${esc(map.get(t.musteriId) ?? '—')}</td><td style="text-align:right">${esc(tutarFormatla(t.tutar))}</td><td>${esc(TAHSILAT_KANAL_LABEL[t.kanal])}</td></tr>`,
    )
    .join('')

  const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/>
<title>Tahsilat özeti</title>
<style>
body{font-family:sans-serif;margin:24px;color:#323338;font-size:14px}
h1{font-size:20px} h2{font-size:15px;margin-top:28px}
table{border-collapse:collapse;width:100%;max-width:720px;margin-top:8px}
th,td{border:1px solid #e6e9ef;padding:8px 10px;text-align:left}
th{background:#f5f6f8;font-weight:600}
.muted{color:#676879;font-size:12px}
</style></head><body>
<h1>Tahsilat özeti</h1>
<p class="muted">${esc(p.tarihEtiket)} · Yerel CRM — yazdırmayı PDF olarak kaydedebilirsiniz.</p>
<p><strong>Bugün (onaylı tahsilat toplamı):</strong> ${esc(tutarFormatla(bugunToplam))} · ${p.bugun.length} kayıt<br/>
<strong>Son 7 gün (onaylı toplam):</strong> ${esc(tutarFormatla(haftaToplam))} · ${p.hafta.length} kayıt</p>
${p.bugun.length ? `<h2>Bugünkü kalemler</h2><table><thead><tr><th>Fiş</th><th>Müşteri</th><th>Tutar</th><th>Kanal</th></tr></thead><tbody>${bugunRows}</tbody></table>` : ''}
<h2>Son 7 gün — kanal</h2>
<table><thead><tr><th>Kanal</th><th>Tutar</th></tr></thead><tbody>${kanalRows || '<tr><td colspan="2">Kayıt yok</td></tr>'}</tbody></table>
<p class="muted" style="margin-top:32px">Bu belge bilgi amaçlıdır.</p>
<script>window.onload=function(){ window.print(); }</script>
</body></html>`
  const w = window.open('', '_blank')
  if (w) {
    w.document.write(html)
    w.document.close()
  }
}
