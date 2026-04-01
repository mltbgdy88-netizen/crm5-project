import { tutarFormatla } from './format'
import { TAHSILAT_KANAL_LABEL } from '../types'
import type { Musteri, TahsilatFisi } from '../types'

export function makbuzYazdirPenceresi(
  f: TahsilatFisi,
  musteri: Musteri,
): void {
  const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/>
<title>Makbuz ${f.makbuzNo}</title>
<style>
body{font-family:sans-serif;margin:24px;color:#323338}
h1{font-size:18px}
.box{border:1px solid #e6e9ef;padding:16px;border-radius:8px;margin-top:12px}
</style></head><body>
<h1>Tahsilat makbuzu</h1>
<p><strong>Makbuz no:</strong> ${f.makbuzNo}</p>
<p><strong>Fiş no:</strong> ${f.fisNo}</p>
<p><strong>Tarih:</strong> ${new Date(f.createdAt).toLocaleString('tr-TR')}</p>
<div class="box">
<p><strong>Müşteri:</strong> ${musteri.unvan}</p>
<p><strong>Tutar:</strong> ${tutarFormatla(f.tutar)}</p>
<p><strong>Kanal:</strong> ${TAHSILAT_KANAL_LABEL[f.kanal]}</p>
<p><strong>Temsilci:</strong> ${f.temsilciAdi || '—'}</p>
${f.aciklama ? `<p><strong>Açıklama:</strong> ${f.aciklama}</p>` : ''}
</div>
<p style="margin-top:24px;font-size:11px;color:#666">Bu belge yerel CRM çıktısıdır.</p>
<script>window.onload=function(){ window.print(); }</script>
</body></html>`
  const w = window.open('', '_blank')
  if (w) {
    w.document.write(html)
    w.document.close()
  }
}
