import type { StockReservation } from '../../types'

/** Ürün için tüm siparişlerdeki aktif rezerv miktar toplamı. */
export function aktifRezervToplamiUrunIcin(
  reservations: readonly StockReservation[],
  urunId: string,
): number {
  let t = 0
  for (const r of reservations) {
    if (r.durum !== 'aktif' || r.urunId !== urunId) continue
    t += r.miktar
  }
  return t
}

/**
 * Kullanılabilir stok (bilgi): fiziksel − aktif rezerv.
 * Ham sonuç negatifse **0** döner (rezerv fiziksel stoku aşıyor olabilir; stokMiktar değişmez).
 */
export function kullanilabilirStokHesapla(
  fizikselStokMiktar: number,
  aktifRezervToplami: number,
): number {
  const ham = fizikselStokMiktar - aktifRezervToplami
  return Math.max(0, ham)
}

/** Kısıtlama uygulanmamış fark (negatif = aşım). */
export function hamKullanilabilirStok(
  fizikselStokMiktar: number,
  aktifRezervToplami: number,
): number {
  return fizikselStokMiktar - aktifRezervToplami
}

export function rezervFizikselStokuAsiyor(
  fizikselStokMiktar: number,
  aktifRezervToplami: number,
): boolean {
  return aktifRezervToplami > fizikselStokMiktar
}
