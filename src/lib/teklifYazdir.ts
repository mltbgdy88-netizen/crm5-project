import { tutarFormatla } from './format'
import type { Musteri, Teklif, Urun } from '../types'
import { TEKLIF_DURUM_LABEL } from '../types'
import { kdvBol, kalemSatirNet, teklifAraToplamKdvHaric } from './teklifHesap'

export function teklifYazdirPenceresi(
  teklif: Teklif,
  musteri: Musteri,
  urunById: (id: string) => Urun | undefined | null,
) {
  const ara = teklifAraToplamKdvHaric(teklif.kalemler, teklif.genelIskontoYuzde)
  const { kdvTutari, genelToplam } = kdvBol(ara, teklif.kdvOrani)
  const satirlar = teklif.kalemler
    .map((k) => {
      const u = urunById(k.urunId)
      const net = kalemSatirNet(k)
      return `<tr>
        <td>${u?.kod ?? '—'}</td>
        <td>${u?.ad ?? '—'}</td>
        <td style="text-align:right">${k.miktar}</td>
        <td style="text-align:right">${tutarFormatla(k.birimFiyat)}</td>
        <td style="text-align:right">${k.iskontoYuzde}%</td>
        <td style="text-align:right">${k.manuelFiyat ? 'M' : ''}</td>
        <td style="text-align:right">${tutarFormatla(net)}</td>
      </tr>`
    })
    .join('')

  const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/>
<title>Teklif ${teklif.teklifNo}</title>
<style>
body{font-family:sans-serif;margin:24px;color:#323338}
h1{font-size:18px}
table{width:100%;border-collapse:collapse;font-size:13px}
th,td{border:1px solid #e6e9ef;padding:8px;text-align:left}
th{background:#fafbfc}
.tot{text-align:right;margin-top:16px;font-size:14px}
</style></head><body>
<h1>Teklif</h1>
<p><strong>No:</strong> ${teklif.teklifNo} &nbsp; <strong>Durum:</strong> ${TEKLIF_DURUM_LABEL[teklif.durum]}</p>
<p><strong>Müşteri:</strong> ${musteri.unvan}<br/>
${musteri.vergiNo ? `<strong>VKN:</strong> ${musteri.vergiNo}` : ''}</p>
<table>
<thead><tr><th>Kod</th><th>Ürün</th><th>Miktar</th><th>Birim</th><th>İsk.%</th><th>Öz.f</th><th>Tutar</th></tr></thead>
<tbody>${satirlar}</tbody>
</table>
<div class="tot">
<p>Ara toplam (KDV hariç): ${tutarFormatla(ara)}</p>
<p>Genel iskonto: ${teklif.genelIskontoYuzde}%</p>
<p>KDV (${teklif.kdvOrani}%): ${tutarFormatla(kdvTutari)}</p>
<p><strong>Genel toplam: ${tutarFormatla(genelToplam)}</strong></p>
</div>
${teklif.notlar ? `<p><strong>Notlar:</strong><br/>${teklif.notlar.replace(/\n/g, '<br/>')}</p>` : ''}
<p style="margin-top:32px;font-size:11px;color:#666">Yazdırmak için Ctrl+P — PDF olarak kaydedebilirsiniz.</p>
<script>window.onload=function(){ window.print(); }</script>
</body></html>`

  const w = window.open('', '_blank')
  if (w) {
    w.document.write(html)
    w.document.close()
  }
}
