/** Türk lirası, Türkiye yerel biçimi. */
export function tutarFormatla(sayi: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(sayi)
}

/** ISO tarih dizisini Türkçe kısa tarih metnine çevirir. */
export function tarihFormatla(iso: string): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      dateStyle: 'medium',
      timeStyle: undefined,
    }).format(new Date(iso))
  } catch {
    return iso
  }
}
