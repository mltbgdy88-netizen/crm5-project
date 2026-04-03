/** Rota / genel yetki reddi (Navigate state + palet) */
export const YETKI_YOK_MESAJ = 'Bu işlem için yetkiniz yok'

/** Form alanı üst açıklaması */
export const YETKI_YOK_FORM_MESAJ = 'Bu işlem için yetkiniz bulunmuyor'

/** Ayarlar hub kilitli kart (title / erişilebilir adı) */
export const AYAR_HUB_KILIT_ACIKLAMA = 'Bu ayara erişim yetkiniz yok'

/** `react-router` location.state anahtarı — Layout banner */
export const YETKI_UYARI_STATE_KEY = 'crmYetkiUyari' as const

export type YetkiUyariLocationState = {
  [YETKI_UYARI_STATE_KEY]?: string
}
