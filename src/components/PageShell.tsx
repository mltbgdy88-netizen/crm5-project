import type { ReactNode } from 'react'
import {
  crmPageDesc,
  crmPageHeader,
  crmPageKicker,
  crmPageTitle,
} from '../ui/crmUi'

type PageShellProps = {
  /** Opsiyonel üst etiket (örn. modül adı) */
  kicker?: string
  title: string
  description?: ReactNode
  actions?: ReactNode
  /** Filtre / araç şeridi */
  toolbar?: ReactNode
  children: ReactNode
}

/**
 * Liste, arşiv ve form sayfaları için ortak üst iskelet.
 * İş kurallarını değiştirmez; yalnızca düzen sağlar.
 */
export function PageShell({
  kicker,
  title,
  description,
  actions,
  toolbar,
  children,
}: PageShellProps) {
  return (
    <div className="space-y-6">
      <header className={crmPageHeader}>
        <div className="min-w-0 space-y-1">
          {kicker ? <p className={crmPageKicker}>{kicker}</p> : null}
          <h1 className={crmPageTitle}>{title}</h1>
          {description ? (
            <div className={crmPageDesc}>{description}</div>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        ) : null}
      </header>
      {toolbar ? (
        <div className="rounded-xl border border-crm-border bg-crm-surface p-4 shadow-sm">
          {toolbar}
        </div>
      ) : null}
      {children}
    </div>
  )
}
