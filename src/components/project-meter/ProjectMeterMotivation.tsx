import { crmCard } from '../../ui/crmUi'

export function ProjectMeterMotivation({ message }: { message: string }) {
  return (
    <section
      className={`${crmCard} border-[#d8e8ff] bg-gradient-to-r from-[#f8fbff] via-white to-[#f6fffb] p-5`}
    >
      <p className="text-xs uppercase tracking-[0.18em] text-[#526d8b]">Motivasyon kutusu</p>
      <p className="mt-2 text-sm leading-relaxed text-[#2e425a]">{message}</p>
    </section>
  )
}
