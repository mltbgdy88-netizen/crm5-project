import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AyarlarLayout } from './components/AyarlarLayout'
import { AyarlarMerkeziHub } from './components/AyarlarMerkeziHub'
import { CrmProvider } from './context/CrmContext'
import { Layout } from './components/Layout'
import { AnaSayfa } from './pages/AnaSayfa'
import { Contacts } from './pages/Contacts'
import { Companies } from './pages/Companies'
import { Deals } from './pages/Deals'
import { Musteriler } from './pages/Musteriler'
import { MusteriDetay } from './pages/MusteriDetay'
import { Urunler } from './pages/Urunler'
import { Teklifler } from './pages/Teklifler'
import { TeklifDuzenle } from './pages/TeklifDuzenle'
import { HizliSatis } from './pages/HizliSatis'
import { SatisArsivi } from './pages/SatisArsivi'
import { SatisHedefleri } from './pages/SatisHedefleri'
import { Finans } from './pages/Finans'
import { MusteriEkstre } from './pages/MusteriEkstre'
import { OdemeYonlendirme } from './pages/OdemeYonlendirme'
import { DepoPanel } from './pages/DepoPanel'
import { DepoIsEmriDetay } from './pages/DepoIsEmriDetay'
import { DepoArsivi } from './pages/DepoArsivi'
import { WhatsAppMerkezi } from './pages/WhatsAppMerkezi'
import { WhatsappSiparisler } from './pages/WhatsappSiparisler'
import { WhatsappSiparisDetay } from './pages/WhatsappSiparisDetay'
import { Gorevler } from './pages/Gorevler'
import { YapayZekaPanel } from './pages/YapayZekaPanel'
import { SesliAsistan } from './pages/SesliAsistan'
import { EntegrasyonMerkezi } from './pages/EntegrasyonMerkezi'
import { KurumsalYonetim } from './pages/KurumsalYonetim'
import { SaasMerkezi } from './pages/SaasMerkezi'
import { KvkkGuvenMerkezi } from './pages/KvkkGuvenMerkezi'
import { BelgeCiktiMerkezi } from './pages/BelgeCiktiMerkezi'
import { OnboardingMerkezi } from './pages/OnboardingMerkezi'
import { PazarlamaBaglilikMerkezi } from './pages/PazarlamaBaglilikMerkezi'
import { SektorDikeyMerkezi } from './pages/SektorDikeyMerkezi'
import { PerakendeMagazaMerkezi } from './pages/PerakendeMagazaMerkezi'
import { EticaretMerkezi } from './pages/EticaretMerkezi'
import { SahaPazarlamaciMerkezi } from './pages/SahaPazarlamaciMerkezi'
import { BayiYonetimMerkezi } from './pages/BayiYonetimMerkezi'
import { ProjectMeterPage } from './pages/ProjectMeterPage'
import { GenelAyarlarMerkezi } from './pages/GenelAyarlarMerkezi'
import { FirmaBilgileriSayfasi } from './pages/FirmaBilgileriSayfasi'
import { SatisAyarlariSayfasi } from './pages/SatisAyarlariSayfasi'
import { FinansAyarlariSayfasi } from './pages/FinansAyarlariSayfasi'
import { OperasyonAyarlariSayfasi } from './pages/OperasyonAyarlariSayfasi'
import { KurulumSihirbaziSayfasi } from './pages/KurulumSihirbaziSayfasi'
import { ModulKesfetPage } from './pages/ModulKesfetPage'
import { ModulYakindaPage } from './pages/ModulYakindaPage'

export default function App() {
  return (
    <BrowserRouter>
      <CrmProvider>
        <Routes>
          <Route path="/odemeler/:id" element={<OdemeYonlendirme />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<AnaSayfa />} />
            <Route path="musteriler" element={<Musteriler />} />
            <Route path="musteriler/:id" element={<MusteriDetay />} />
            <Route path="contacts" element={<Contacts />} />
            <Route path="companies" element={<Companies />} />
            <Route path="deals" element={<Deals />} />
            <Route path="urunler" element={<Urunler />} />
            <Route path="teklifler" element={<Teklifler />} />
            <Route path="teklifler/:id" element={<TeklifDuzenle />} />
            <Route path="hizli-satis" element={<HizliSatis />} />
            <Route path="satis-arsivi" element={<SatisArsivi />} />
            <Route path="satis-hedefleri" element={<SatisHedefleri />} />
            <Route path="whatsapp-siparisler/:id" element={<WhatsappSiparisDetay />} />
            <Route path="whatsapp-siparisler" element={<WhatsappSiparisler />} />
            <Route path="gorevler" element={<Gorevler />} />
            <Route path="yapay-zeka" element={<YapayZekaPanel />} />
            <Route path="sesli-asistan" element={<SesliAsistan />} />
            <Route
              path="entegrasyon"
              element={<Navigate to="/ayarlar/entegrasyon" replace />}
            />
            <Route
              path="kurumsal"
              element={<Navigate to="/ayarlar/kurumsal" replace />}
            />
            <Route path="kvkk" element={<Navigate to="/ayarlar/kvkk" replace />} />
            <Route path="belge" element={<Navigate to="/ayarlar/belge" replace />} />
            <Route path="onboarding" element={<OnboardingMerkezi />} />
            <Route path="kurulum" element={<KurulumSihirbaziSayfasi />} />
            <Route path="pazarlama" element={<PazarlamaBaglilikMerkezi />} />
            <Route path="saha" element={<SahaPazarlamaciMerkezi />} />
            <Route path="bayi" element={<BayiYonetimMerkezi />} />
            <Route path="sektor" element={<SektorDikeyMerkezi />} />
            <Route path="perakende" element={<PerakendeMagazaMerkezi />} />
            <Route path="eticaret" element={<EticaretMerkezi />} />
            <Route path="saas" element={<Navigate to="/ayarlar/saas-kurulum" replace />} />
            <Route path="ayarlar" element={<AyarlarLayout />}>
              <Route index element={<AyarlarMerkeziHub />} />
              <Route path="kurumsal" element={<KurumsalYonetim />} />
              <Route path="genel-ayarlar" element={<GenelAyarlarMerkezi />} />
              <Route path="firma-bilgileri" element={<FirmaBilgileriSayfasi />} />
              <Route
                path="kullanici-yetki"
                element={
                  <KurumsalYonetim
                    baslangicSekme="kullanici"
                    gorunurSekmeler={['kullanici', 'roller', 'oturum']}
                  />
                }
              />
              <Route path="satis-ayarlari" element={<SatisAyarlariSayfasi />} />
              <Route path="finans-ayarlari" element={<FinansAyarlariSayfasi />} />
              <Route
                path="operasyon-ayarlari"
                element={<OperasyonAyarlariSayfasi />}
              />
              <Route
                path="bildirim-whatsapp"
                element={<WhatsAppMerkezi />}
              />
              <Route path="entegrasyon" element={<EntegrasyonMerkezi />} />
              <Route path="kvkk" element={<KvkkGuvenMerkezi />} />
              <Route path="belge" element={<BelgeCiktiMerkezi />} />
              <Route path="saas-kurulum" element={<SaasMerkezi />} />
              <Route
                path="kurulum-sihirbazi"
                element={<KurulumSihirbaziSayfasi />}
              />
              <Route
                path="yardim-onboarding"
                element={<Navigate to="/onboarding" replace />}
              />
            </Route>
            <Route
              path="whatsapp"
              element={<Navigate to="/ayarlar/bildirim-whatsapp" replace />}
            />
            <Route path="finans" element={<Finans />} />
            <Route path="finans/ekstre/:musteriId" element={<MusteriEkstre />} />
            <Route path="depo" element={<DepoPanel />} />
            <Route path="depo/:id" element={<DepoIsEmriDetay />} />
            <Route path="depo-arsivi" element={<DepoArsivi />} />
            <Route path="project-meter" element={<ProjectMeterPage />} />
            <Route path="kesfet" element={<ModulKesfetPage />} />
            <Route path="kesfet/kategori/:slug" element={<ModulKesfetPage />} />
            <Route path="kesfet/yakinda/:modulId" element={<ModulYakindaPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </CrmProvider>
    </BrowserRouter>
  )
}
