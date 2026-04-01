import { tarihFormatla, tutarFormatla } from './format'
import {
  DEPO_DURUM_LABEL,
  SEVK_ONCELIK_LABEL,
  type DepoIsEmri,
  type Musteri,
  type Satis,
  type Urun,
} from '../types'

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function satirHtml(
  s: Satis,
  urunById: (id: string | null) => Urun | undefined,
): string {
  return s.kalemler
    .map((k) => {
      const u = urunById(k.urunId)
      const ad = u?.ad ?? k.urunId
      return `<tr><td>${esc(ad)}</td><td style="text-align:right">${k.miktar}</td><td style="text-align:right">${esc(tutarFormatla(k.birimFiyat))}</td></tr>`
    })
    .join('')
}

export function depoFisYazdir(
  d: DepoIsEmri,
  satis: Satis,
  musteri: Musteri,
  urunById: (id: string | null) => Urun | undefined,
): void {
  const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/>
<title>Depo fişi ${d.depoFisNo}</title>
<style>body{font-family:sans-serif;margin:24px;color:#323338} table{border-collapse:collapse;width:100%;max-width:640px;margin-top:12px} th,td{border:1px solid #ddd;padding:8px} th{background:#f5f5f5}</style></head><body>
<h1>Depo fişi</h1>
<p><strong>No:</strong> ${esc(d.depoFisNo)}</p>
<p><strong>Durum:</strong> ${esc(DEPO_DURUM_LABEL[d.durum])} · <strong>Öncelik:</strong> ${esc(SEVK_ONCELIK_LABEL[d.sevkOnceligi])}</p>
<p><strong>Müşteri:</strong> ${esc(musteri.unvan)}</p>
<p><strong>Satış:</strong> ${esc(satis.satisNo)} · <strong>Planlanan teslimat:</strong> ${planlananTarihMetni(d.planlananTeslimat)}</p>
${d.sevkiyatNotlari ? `<p><strong>Sevkiyat notu:</strong> ${esc(d.sevkiyatNotlari)}</p>` : ''}
<table><thead><tr><th>Ürün</th><th>Miktar</th><th>Birim fiyat</th></tr></thead><tbody>${satirHtml(satis, urunById)}</tbody></table>
<p style="margin-top:24px;font-size:11px;color:#666">Yerel CRM — depo çıktısı</p>
<script>window.onload=function(){ window.print(); }</script>
</body></html>`

  const w = window.open('', '_blank')
  if (w) {
    w.document.write(html)
    w.document.close()
  }
}

function planlananTarihMetni(iso: string): string {
  if (!iso) return '—'
  try {
    return esc(
      new Intl.DateTimeFormat('tr-TR', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso)),
    )
  } catch {
    return esc(iso)
  }
}

export function teslimBelgeYazdir(
  d: DepoIsEmri,
  satis: Satis,
  musteri: Musteri,
  urunById: (id: string | null) => Urun | undefined,
): void {
  const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/>
<title>Teslim fişi ${d.teslimFisNo || d.depoFisNo}</title>
<style>body{font-family:sans-serif;margin:24px;color:#323338} .box{border:1px solid #e6e9ef;padding:16px;border-radius:8px;margin-top:12px} table{border-collapse:collapse;width:100%;max-width:640px;margin-top:12px} th,td{border:1px solid #ddd;padding:8px}</style></head><body>
<h1>Ürün teslim fişi</h1>
<p><strong>Teslim no:</strong> ${esc(d.teslimFisNo || '—')} · <strong>Depo no:</strong> ${esc(d.depoFisNo)}</p>
<p><strong>Müşteri:</strong> ${esc(musteri.unvan)}</p>
<p><strong>Teslim personeli:</strong> ${esc(d.teslimPersoneli || '—')} · <strong>Teslim tarihi:</strong> ${d.teslimGerceklesmeTarihi ? esc(tarihFormatla(d.teslimGerceklesmeTarihi)) : '—'}</p>
<div class="box">
<p><strong>Teslim kanıtı:</strong> ${esc(d.teslimKanitiNot || '—')}</p>
${d.teslimFotografDataUrl ? `<p><img src="${d.teslimFotografDataUrl.replace(/"/g, '&quot;')}" alt="foto" style="max-width:100%;max-height:280px;border-radius:8px"/></p>` : '<p><em>Fotoğraf yok</em></p>'}
${d.teslimImzaDataUrl ? `<p>İmza:<br/><img src="${d.teslimImzaDataUrl.replace(/"/g, '&quot;')}" alt="imza" style="max-width:320px;border:1px solid #eee"/></p>` : '<p><em>İmza yok</em></p>'}
</div>
<table><thead><tr><th>Ürün</th><th>Miktar</th><th>Birim fiyat</th></tr></thead><tbody>${satirHtml(satis, urunById)}</tbody></table>
<p style="margin-top:24px;font-size:11px;color:#666">Yerel CRM — teslim belgesi</p>
<script>window.onload=function(){ window.print(); }</script>
</body></html>`
  const w = window.open('', '_blank')
  if (w) {
    w.document.write(html)
    w.document.close()
  }
}
