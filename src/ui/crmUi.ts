/** Ortak sınıflar — açık mod “pano” görünümü (yumuşak teal vurgu). */

export const crmInput =
  'mt-1 w-full rounded-lg border border-[#e6e9ef] bg-white px-3 py-2 text-sm text-[#323338] shadow-sm placeholder:text-[#676879]/80 focus:border-[#c5e4e7] focus:outline-none focus:ring-2 focus:ring-[#c5e4e7]/60'

export const crmLabel = 'block text-xs font-medium text-[#676879]'

export const crmPrimaryBtn =
  'rounded-lg bg-[#c5e4e7] px-4 py-2 text-sm font-semibold text-[#323338] shadow-sm transition-colors hover:bg-[#b0d9df] active:bg-[#9ec9d0]'

export const crmGhostBtn =
  'rounded-lg border border-[#e6e9ef] bg-white px-4 py-2 text-sm font-medium text-[#676879] shadow-sm transition-colors hover:bg-[#f5f6f8]'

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

/** Sol menü — normal */
export const crmNavItem =
  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-crm-muted transition-colors hover:bg-crm-canvas hover:text-crm-text'

/** Sol menü — aktif rota */
export const crmNavItemActive =
  'bg-crm-accent text-crm-text shadow-sm ring-1 ring-crm-border/60'

/** Üst çubuk ikon düğmesi */
export const crmTopbarIconBtn =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-crm-border bg-crm-surface text-crm-muted transition hover:bg-crm-canvas hover:text-crm-text'

/** Rozet (bildirim sayısı) */
export const crmBadge =
  'inline-flex min-h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--color-crm-indigo)_18%,transparent)] px-1 text-[10px] font-bold text-crm-indigo'

/** Sayfa üst kabuğu — başlık bandı */
export const crmPageHeader =
  'flex flex-col gap-4 border-b border-crm-border pb-6 sm:flex-row sm:items-end sm:justify-between'

export const crmPageKicker =
  'text-[11px] font-semibold uppercase tracking-wider text-crm-muted'
