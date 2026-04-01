import { crmCard } from '../../ui/crmUi'

export function CursorSuggestionsHeader({ onRunNow }: { onRunNow: () => void }) {
  return (
    <section
      className={`${crmCard} border-[#dbe6ff] bg-gradient-to-br from-[#f8faff] via-white to-[#f3fffb] p-5`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-crm-text">Cursor&apos;un Tavsiyeleri</h2>
          <p className="mt-1 max-w-3xl text-sm text-crm-muted">
            Bu bolum, sistemin gelisimi icin uretilen onerileri ve potansiyel buyume firsatlarini
            gosterir.
          </p>
        </div>
        <button
          type="button"
          onClick={onRunNow}
          className="rounded-lg bg-[#2d6cdf] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#285ec2]"
        >
          Simdi Tara
        </button>
      </div>
      <p className="mt-3 rounded-lg border border-[#ffe1b3] bg-[#fff8ea] px-3 py-2 text-xs font-medium text-[#9a5b00]">
        Bu bölümde üretilen öneriler otomatik uygulanmaz. Tüm öneriler yalnızca inceleme ve onay
        sonrası görev listesine dönüştürülür.
      </p>
    </section>
  )
}
