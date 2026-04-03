import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AyarlarLayout } from './components/AyarlarLayout'
import { AyarlarMerkeziHub } from './components/AyarlarMerkeziHub'
import { CrmProvider } from './context/CrmContext'
import { Layout } from './components/Layout'
import { AnaSayfa } from './pages/AnaSayfa'
import { TasarimOrnekPano } from './pages/TasarimOrnekPano'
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
import { SatisPerformans } from './pages/SatisPerformans'
import { Finans } from './pages/Finans'
import { MusteriEkstre } from './pages/MusteriEkstre'
import { OdemeYonlendirme } from './pages/OdemeYonlendirme'
import { DepoPanel } from './pages/DepoPanel'
import { DepoIsEmriDetay } from './pages/DepoIsEmriDetay'
import { DepoArsivi } from './pages/DepoArsivi'
import { TedarikOzet } from './pages/TedarikOzet'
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
import { RequireIslem } from './components/RequireIslem'
import { RequireModul } from './components/RequireModul'

export default function App() {
  return (
    <BrowserRouter>
      <CrmProvider>
        <Routes>
          <Route path="/odemeler/:id" element={<OdemeYonlendirme />} />
          <Route path="/" element={<Layout />}>
            <Route
              index
              element={
                <RequireModul modul="ana_sayfa">
                  <AnaSayfa />
                </RequireModul>
              }
            />
            <Route
              path="tasarim-ornek"
              element={
                <RequireModul modul="ana_sayfa">
                  <TasarimOrnekPano />
                </RequireModul>
              }
            />
            <Route
              path="musteriler"
              element={
                <RequireModul modul="musteri">
                  <Musteriler />
                </RequireModul>
              }
            />
            <Route
              path="musteriler/:id"
              element={
                <RequireModul modul="musteri">
                  <MusteriDetay />
                </RequireModul>
              }
            />
            <Route
              path="contacts"
              element={
                <RequireModul modul="musteri">
                  <Contacts />
                </RequireModul>
              }
            />
            <Route
              path="companies"
              element={
                <RequireModul modul="musteri">
                  <Companies />
                </RequireModul>
              }
            />
            <Route
              path="deals"
              element={
                <RequireModul modul="teklif">
                  <Deals />
                </RequireModul>
              }
            />
            <Route
              path="urunler"
              element={
                <RequireModul modul="depo">
                  <Urunler />
                </RequireModul>
              }
            />
            <Route
              path="teklifler"
              element={
                <RequireModul modul="teklif">
                  <Teklifler />
                </RequireModul>
              }
            />
            <Route
              path="teklifler/:id"
              element={
                <RequireModul modul="teklif">
                  <TeklifDuzenle />
                </RequireModul>
              }
            />
            <Route
              path="hizli-satis"
              element={
                <RequireModul modul="teklif">
                  <HizliSatis />
                </RequireModul>
              }
            />
            <Route
              path="satis-arsivi"
              element={
                <RequireModul modul="satis">
                  <SatisArsivi />
                </RequireModul>
              }
            />
            <Route
              path="satis-hedefleri"
              element={
                <RequireModul modul="satis">
                  <SatisHedefleri />
                </RequireModul>
              }
            />
            <Route
              path="satis-performans"
              element={
                <RequireModul modul="satis">
                  <SatisPerformans />
                </RequireModul>
              }
            />
            <Route
              path="whatsapp-siparisler/:id"
              element={
                <RequireModul modul="whatsapp">
                  <WhatsappSiparisDetay />
                </RequireModul>
              }
            />
            <Route
              path="whatsapp-siparisler"
              element={
                <RequireModul modul="whatsapp">
                  <WhatsappSiparisler />
                </RequireModul>
              }
            />
            <Route
              path="gorevler"
              element={
                <RequireModul modul="gorev">
                  <Gorevler />
                </RequireModul>
              }
            />
            <Route
              path="yapay-zeka"
              element={
                <RequireModul modul="yapay_zeka">
                  <YapayZekaPanel />
                </RequireModul>
              }
            />
            <Route
              path="sesli-asistan"
              element={
                <RequireModul modul="yapay_zeka">
                  <SesliAsistan />
                </RequireModul>
              }
            />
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
            <Route
              path="onboarding"
              element={
                <RequireModul modul="ana_sayfa">
                  <OnboardingMerkezi />
                </RequireModul>
              }
            />
            <Route
              path="kurulum"
              element={
                <RequireModul modul="ana_sayfa">
                  <KurulumSihirbaziSayfasi />
                </RequireModul>
              }
            />
            <Route
              path="pazarlama"
              element={
                <RequireModul modul="ana_sayfa">
                  <PazarlamaBaglilikMerkezi />
                </RequireModul>
              }
            />
            <Route
              path="saha"
              element={
                <RequireModul modul="ana_sayfa">
                  <SahaPazarlamaciMerkezi />
                </RequireModul>
              }
            />
            <Route
              path="bayi"
              element={
                <RequireModul modul="ana_sayfa">
                  <BayiYonetimMerkezi />
                </RequireModul>
              }
            />
            <Route
              path="sektor"
              element={
                <RequireModul modul="ana_sayfa">
                  <SektorDikeyMerkezi />
                </RequireModul>
              }
            />
            <Route
              path="perakende"
              element={
                <RequireModul modul="ana_sayfa">
                  <PerakendeMagazaMerkezi />
                </RequireModul>
              }
            />
            <Route
              path="eticaret"
              element={
                <RequireModul modul="ana_sayfa">
                  <EticaretMerkezi />
                </RequireModul>
              }
            />
            <Route path="saas" element={<Navigate to="/ayarlar/saas-kurulum" replace />} />
            <Route path="ayarlar" element={<AyarlarLayout />}>
              <Route
                index
                element={
                  <RequireModul
                    modulAny={['kurumsal', 'entegrasyon', 'whatsapp', 'finans']}
                  >
                    <AyarlarMerkeziHub />
                  </RequireModul>
                }
              />
              <Route
                path="kurumsal"
                element={
                  <RequireModul modul="kurumsal">
                    <KurumsalYonetim />
                  </RequireModul>
                }
              />
              <Route
                path="genel-ayarlar"
                element={
                  <RequireModul modulAny={['kurumsal', 'finans', 'gorev']}>
                    <GenelAyarlarMerkezi />
                  </RequireModul>
                }
              />
              <Route
                path="firma-bilgileri"
                element={
                  <RequireModul modul="kurumsal">
                    <FirmaBilgileriSayfasi />
                  </RequireModul>
                }
              />
              <Route
                path="kullanici-yetki"
                element={
                  <RequireModul modul="kurumsal">
                    <KurumsalYonetim
                      baslangicSekme="kullanici"
                      gorunurSekmeler={['kullanici', 'roller', 'oturum']}
                    />
                  </RequireModul>
                }
              />
              <Route
                path="satis-ayarlari"
                element={
                  <RequireModul modul="satis">
                    <SatisAyarlariSayfasi />
                  </RequireModul>
                }
              />
              <Route
                path="finans-ayarlari"
                element={
                  <RequireModul modul="finans">
                    <RequireIslem islem="finans_ayar">
                      <FinansAyarlariSayfasi />
                    </RequireIslem>
                  </RequireModul>
                }
              />
              <Route
                path="operasyon-ayarlari"
                element={
                  <RequireModul modul="depo">
                    <OperasyonAyarlariSayfasi />
                  </RequireModul>
                }
              />
              <Route
                path="bildirim-whatsapp"
                element={
                  <RequireModul modul="whatsapp">
                    <WhatsAppMerkezi />
                  </RequireModul>
                }
              />
              <Route
                path="entegrasyon"
                element={
                  <RequireModul modul="entegrasyon">
                    <EntegrasyonMerkezi />
                  </RequireModul>
                }
              />
              <Route
                path="kvkk"
                element={
                  <RequireModul modul="kurumsal">
                    <KvkkGuvenMerkezi />
                  </RequireModul>
                }
              />
              <Route
                path="belge"
                element={
                  <RequireModul modul="kurumsal">
                    <BelgeCiktiMerkezi />
                  </RequireModul>
                }
              />
              <Route
                path="saas-kurulum"
                element={
                  <RequireModul modul="kurumsal">
                    <SaasMerkezi />
                  </RequireModul>
                }
              />
              <Route
                path="kurulum-sihirbazi"
                element={
                  <RequireModul modul="ana_sayfa">
                    <KurulumSihirbaziSayfasi />
                  </RequireModul>
                }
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
            <Route
              path="finans"
              element={
                <RequireModul modul="finans">
                  <Finans />
                </RequireModul>
              }
            />
            <Route
              path="finans/ekstre/:musteriId"
              element={
                <RequireModul modul="finans">
                  <MusteriEkstre />
                </RequireModul>
              }
            />
            <Route
              path="depo"
              element={
                <RequireModul modul="depo">
                  <DepoPanel />
                </RequireModul>
              }
            />
            <Route
              path="depo/:id"
              element={
                <RequireModul modul="depo">
                  <DepoIsEmriDetay />
                </RequireModul>
              }
            />
            <Route
              path="depo-arsivi"
              element={
                <RequireModul modul="depo">
                  <DepoArsivi />
                </RequireModul>
              }
            />
            <Route
              path="tedarik"
              element={
                <RequireModul modul="depo">
                  <TedarikOzet />
                </RequireModul>
              }
            />
            <Route
              path="project-meter"
              element={
                <RequireModul modul="ana_sayfa">
                  <ProjectMeterPage />
                </RequireModul>
              }
            />
            <Route
              path="kesfet"
              element={
                <RequireModul modul="ana_sayfa">
                  <ModulKesfetPage />
                </RequireModul>
              }
            />
            <Route
              path="kesfet/kategori/:slug"
              element={
                <RequireModul modul="ana_sayfa">
                  <ModulKesfetPage />
                </RequireModul>
              }
            />
            <Route
              path="kesfet/yakinda/:modulId"
              element={
                <RequireModul modul="ana_sayfa">
                  <ModulYakindaPage />
                </RequireModul>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </CrmProvider>
    </BrowserRouter>
  )
}
