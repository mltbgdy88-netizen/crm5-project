/** Ortak sınıflar — açık mod “pano” görünümü (yumuşak teal vurgu). */

export const crmInput =
  'mt-1 w-full rounded-lg border border-[#e6e9ef] bg-white px-3 py-2 text-sm text-[#323338] shadow-sm placeholder:text-[#676879]/80 focus:border-[#c5e4e7] focus:outline-none focus:ring-2 focus:ring-[#c5e4e7]/60'

export const crmLabel = 'block text-xs font-medium text-[#676879]'

export const crmPrimaryBtn =
  'rounded-lg bg-[#c5e4e7] px-4 py-2 text-sm font-semibold text-[#323338] shadow-sm transition-colors hover:bg-[#b0d9df] active:bg-[#9ec9d0]'

export const crmGhostBtn =
  'rounded-lg border border-[#e6e9ef] bg-white px-4 py-2 text-sm font-medium text-[#676879] shadow-sm transition-colors hover:bg-[#f5f6f8]'

/** İkincil eylem — modül kartı CTA vb. (ghost’tan daha seçilebilir) */
export const crmSecondaryBtn =
  'rounded-lg border border-crm-border bg-[color-mix(in_oklab,var(--color-crm-accent)_26%,var(--color-crm-surface))] px-4 py-2 text-sm font-semibold text-crm-text shadow-sm transition-colors hover:bg-[color-mix(in_oklab,var(--color-crm-accent)_42%,var(--color-crm-surface))] hover:border-crm-brand/25 active:bg-crm-accent'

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

/** Sol menü — grup başlığı */
export const crmNavGroupLabel =
  'mx-1 mb-0.5 rounded-md bg-[color-mix(in_oklab,var(--color-crm-border)_42%,var(--color-crm-canvas))] px-2.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-black [html.theme-saas-koyu_&]:text-crm-text'

const crmNavItemBase =
  'flex items-center gap-2.5 rounded-r-lg rounded-l-md border-l-2 py-2 pl-2.5 pr-3 text-sm font-medium transition-colors'

/** Sol menü — pasif satır (hover’da sol çizgi + mint zemin) */
export const crmNavItem = `${crmNavItemBase} border-l-transparent text-crm-muted hover:border-l-crm-border/90 hover:bg-crm-mint-hero/85 hover:text-crm-text`

/** Sol menü — aktif satır (kurumsal marka rengi sol şerit); crmNavItem ile birlikte kullanılmaz */
export const crmNavItemActive = `${crmNavItemBase} border-l-crm-brand bg-crm-accent text-crm-text shadow-sm ring-1 ring-crm-border/60 hover:bg-crm-accent-hover`

/** Üst çubuk ikon düğmesi */
export const crmTopbarIconBtn =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-crm-border bg-crm-surface text-crm-muted transition hover:bg-crm-canvas hover:text-crm-text'

/** Rozet (bildirim sayısı) */
export const crmBadge =
  'inline-flex min-h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--color-crm-indigo)_18%,transparent)] px-1 text-[10px] font-bold text-crm-indigo'

/** Durum etiketi — ortak taban (düşük doygunluk) */
export const crmStatusPillBase =
  'inline-flex max-w-full items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold leading-tight tabular-nums ring-1'

/** Nötr durum (taslak, iptal, genel) */
export const crmStatusNeutral = `${crmStatusPillBase} bg-[color-mix(in_oklab,var(--color-crm-muted)_12%,var(--color-crm-surface))] text-crm-text ring-crm-border/70`

/** Dikkat / beklemede (onay, sıcak fırsat) */
export const crmStatusAttention = `${crmStatusPillBase} bg-[color-mix(in_oklab,var(--color-crm-warning)_14%,var(--color-crm-surface))] text-[color-mix(in_oklab,var(--color-crm-warning)_38%,var(--color-crm-text))] ring-[color-mix(in_oklab,var(--color-crm-warning)_28%,var(--color-crm-border))]`

/** Olumlu tamamlandı */
export const crmStatusPositive = `${crmStatusPillBase} bg-[color-mix(in_oklab,var(--color-crm-success)_12%,var(--color-crm-surface))] text-[color-mix(in_oklab,var(--color-crm-success)_42%,var(--color-crm-text))] ring-[color-mix(in_oklab,var(--color-crm-success)_26%,var(--color-crm-border))]`

/** Sayfa üst kabuğu — başlık bandı */
export const crmPageHeader =
  'flex flex-col gap-4 border-b border-crm-border pb-6 sm:flex-row sm:items-end sm:justify-between'

export const crmPageKicker =
  'text-[11px] font-semibold uppercase tracking-wider text-crm-muted'
