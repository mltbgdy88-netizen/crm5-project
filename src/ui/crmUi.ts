/** Ortak sınıflar — açık mod “pano” görünümü (yumuşak teal vurgu). */

export const crmInput =
  'mt-1 w-full rounded-lg border border-[#e6e9ef] bg-white px-3 py-2 text-sm text-[#323338] shadow-sm placeholder:text-[#676879]/80 focus:border-[#c5e4e7] focus:outline-none focus:ring-2 focus:ring-[#c5e4e7]/60'

export const crmLabel = 'block text-xs font-medium text-[#676879]'

export const crmPrimaryBtn =
  'rounded-lg bg-[#c5e4e7] px-4 py-2 text-sm font-semibold text-[#323338] shadow-sm transition-colors hover:bg-[#b0d9df] active:bg-[#9ec9d0]'

export const crmGhostBtn =
  'rounded-lg border border-[#e6e9ef] bg-white px-4 py-2 text-sm font-medium text-[#676879] shadow-sm transition-colors hover:bg-[#f5f6f8]'

/** İkincil eylem — modül kartı CTA vb.; ghost’tan daha belirgin (marka çerçeve + hafif gölge) */
export const crmSecondaryBtn =
  'rounded-lg border border-[color-mix(in_oklab,var(--color-crm-brand)_32%,var(--color-crm-border))] bg-[color-mix(in_oklab,var(--color-crm-accent)_36%,var(--color-crm-surface))] px-4 py-2 text-sm font-semibold text-crm-text shadow-sm shadow-[color-mix(in_oklab,var(--color-crm-brand)_12%,transparent)] transition-[color,background-color,border-color,box-shadow] duration-150 hover:bg-[color-mix(in_oklab,var(--color-crm-accent)_52%,var(--color-crm-surface))] hover:border-[color-mix(in_oklab,var(--color-crm-brand)_48%,var(--color-crm-border))] hover:shadow-md hover:shadow-[color-mix(in_oklab,var(--color-crm-brand)_14%,transparent)] active:bg-crm-accent'

export const crmCard =
  'rounded-xl border border-[#e6e9ef] bg-white shadow-sm'

export const crmTableWrap = `${crmCard} overflow-hidden`

export const crmTableHead =
  'border-b border-[#e6e9ef] bg-[#fafbfc] text-xs font-medium uppercase tracking-wide text-[#676879]'

export const crmLink =
  'text-sm font-medium text-[#237078] hover:text-[#1a5c63] hover:underline'

export const crmPageTitle = 'text-2xl font-semibold tracking-tight text-[#323338]'

export const crmPageDesc = 'mt-1 text-sm text-[#676879]'

export const crmTextDanger =
  'text-sm font-medium text-red-600 hover:text-red-700'

export const crmTextAction =
  'text-sm font-medium text-[#237078] hover:text-[#1a5c63]'

/** Sol menü — grup başlığı (daha okunaklı hiyerarşi, hafif çerçeve) */
export const crmNavGroupLabel =
  'mx-1 mb-1 rounded-lg border border-crm-border/70 bg-[color-mix(in_oklab,var(--color-crm-sidebar)_55%,var(--color-crm-canvas))] px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-crm-text [html.theme-saas-koyu_&]:border-crm-border [html.theme-saas-koyu_&]:bg-[color-mix(in_oklab,var(--color-crm-sidebar)_80%,var(--color-crm-canvas))]'

const crmNavItemBase =
  'flex items-center gap-2.5 rounded-r-lg rounded-l-md border-l-[3px] py-2 pl-2.5 pr-3 text-sm transition-[color,background-color,border-color,box-shadow] duration-150'

/** Sol menü — pasif satır (hover’da belirgin mint + sol vurgu) */
export const crmNavItem = `${crmNavItemBase} border-l-transparent font-medium text-crm-muted hover:border-l-[color-mix(in_oklab,var(--color-crm-brand)_45%,transparent)] hover:bg-[color-mix(in_oklab,var(--color-crm-accent)_28%,var(--color-crm-mint-hero))] hover:text-crm-text`

/** Sol menü — aktif satır; crmNavItem ile birlikte kullanılmaz */
export const crmNavItemActive = `${crmNavItemBase} border-l-crm-brand font-semibold text-crm-text shadow-sm ring-1 ring-[color-mix(in_oklab,var(--color-crm-brand)_22%,var(--color-crm-border))] bg-[color-mix(in_oklab,var(--color-crm-accent)_52%,var(--color-crm-surface))] hover:bg-crm-accent-hover hover:ring-[color-mix(in_oklab,var(--color-crm-brand)_28%,var(--color-crm-border))]`

/** Üst çubuk ikon düğmesi */
export const crmTopbarIconBtn =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-crm-border bg-crm-surface text-crm-muted transition hover:bg-crm-canvas hover:text-crm-text'

/** Rozet (bildirim sayısı) — hafif çerçeve ile daha seçilebilir */
export const crmBadge =
  'inline-flex min-h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--color-crm-indigo)_22%,var(--color-crm-surface))] px-1 text-[10px] font-bold text-crm-indigo ring-1 ring-[color-mix(in_oklab,var(--color-crm-indigo)_28%,var(--color-crm-border))] shadow-sm'

/**
 * Durum rozeti tabanı — düşük doygunluk, kurumsal ton.
 * Anlamsal üçlü: crmStatusNeutral (nötr) · crmStatusAttention (dikkat) · crmStatusPositive (olumlu).
 */
export const crmStatusPillBase =
  'inline-flex max-w-full items-center rounded-md px-2 py-0.5 text-[11px] font-semibold leading-tight tabular-nums ring-1 shadow-[0_1px_0_color-mix(in_oklab,var(--color-crm-text)_6%,transparent)]'

/** Nötr — taslak, iptal, genel süreç */
export const crmStatusNeutral = `${crmStatusPillBase} bg-[color-mix(in_oklab,var(--color-crm-muted)_14%,var(--color-crm-surface))] text-crm-text ring-crm-border`

/** Dikkat — onay bekliyor, beklemede, sıcak fırsat */
export const crmStatusAttention = `${crmStatusPillBase} bg-[color-mix(in_oklab,var(--color-crm-warning)_18%,var(--color-crm-surface))] text-[color-mix(in_oklab,var(--color-crm-warning)_42%,var(--color-crm-text))] ring-[color-mix(in_oklab,var(--color-crm-warning)_32%,var(--color-crm-border))]`

/** Olumlu — onaylandı, tamamlandı */
export const crmStatusPositive = `${crmStatusPillBase} bg-[color-mix(in_oklab,var(--color-crm-success)_16%,var(--color-crm-surface))] text-[color-mix(in_oklab,var(--color-crm-success)_48%,var(--color-crm-text))] ring-[color-mix(in_oklab,var(--color-crm-success)_30%,var(--color-crm-border))]`

/**
 * Anlamsal durum rozetleri — tek nesneden seçim (ör. tablo / filtre).
 * Aynı sınıflar: neutral ≈ nötr, attention ≈ dikkat, positive ≈ olumlu.
 */
export const crmDurumRozeti = {
  neutral: crmStatusNeutral,
  attention: crmStatusAttention,
  positive: crmStatusPositive,
} as const

/** Sayfa üst kabuğu — başlık bandı */
export const crmPageHeader =
  'flex flex-col gap-4 border-b border-crm-border pb-6 sm:flex-row sm:items-end sm:justify-between'

export const crmPageKicker =
  'text-[11px] font-semibold uppercase tracking-wider text-crm-muted'
