import { crmCard, crmPageDesc, crmPageTitle } from '../ui/crmUi'

type Props = { baslik: string; aciklama?: string }

export function AyarlarYerTutucu({ baslik, aciklama }: Props) {
  return (
    <div className={`${crmCard} p-6`}>
      <h2 className={crmPageTitle}>{baslik}</h2>
      <p className={crmPageDesc}>
        {aciklama ??
          'Bu modül ayarları yakında burada yapılandırılabilir olacak. Şimdilik diğer sekmeleri kullanabilirsiniz.'}
      </p>
    </div>
  )
}
