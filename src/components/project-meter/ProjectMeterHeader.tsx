import { crmPageDesc, crmPageTitle } from '../../ui/crmUi'

export function ProjectMeterHeader() {
  return (
    <header>
      <h1 className={crmPageTitle}>Proje Olcer</h1>
      <p className={crmPageDesc}>
        Bu ekran, HallederizCRM&apos;in gelisim yolculugunu canli olarak takip etmek icin
        hazirlanmistir.
      </p>
    </header>
  )
}
