import type {
  IslemIzinKodu,
  ModulKodu,
  OrgKullanici,
  OrgYonetimDurumu,
  SistemRolu,
} from './orgYonetimiTipleri'
import {
  ISLEM_IZIN_LISTESI,
  MODUL_LISTESI,
} from './orgYonetimiTipleri'

const KEY = 'crm5-org-yonetim-v1'

/** Aynı sekmede kurumsal ekran güncellenince Layout menüsünün yenilenmesi için */
export const ORG_YONETIM_GUNCELLENDI = 'crm5-org-yonetim-guncellendi'

function tumModullerAcik(): Record<ModulKodu, boolean> {
  const o = {} as Record<ModulKodu, boolean>
  for (const m of MODUL_LISTESI) o[m.kod] = true
  return o
}

/** Eski `karar_merkezi` anahtarını `ana_sayfa` ile değiştirir. */
function migrateModulHaritasi(
  kayit: Record<string, boolean> | undefined,
  varsayilan: Record<ModulKodu, boolean>,
): Record<ModulKodu, boolean> {
  const raw: Record<string, boolean> = kayit ? { ...kayit } : {}
  if (raw.karar_merkezi !== undefined && raw.ana_sayfa === undefined) {
    raw.ana_sayfa = raw.karar_merkezi
  }
  delete raw.karar_merkezi
  const out = { ...varsayilan }
  for (const { kod } of MODUL_LISTESI) {
    if (raw[kod] !== undefined) out[kod] = !!raw[kod]
  }
  return out
}

function migrateRolModulTablosu(
  p: Partial<Record<SistemRolu, Record<string, boolean>>> | undefined,
  varsayilan: OrgYonetimDurumu['rolModul'],
): OrgYonetimDurumu['rolModul'] {
  const roller: SistemRolu[] = ['yonetici', 'mudur', 'muhasebeci', 'personel']
  const out = { ...varsayilan }
  for (const rol of roller) {
    out[rol] = migrateModulHaritasi(p?.[rol], varsayilan[rol])
  }
  return out
}

function varsayilanRolModul(): Record<
  SistemRolu,
  Record<ModulKodu, boolean>
> {
  const tum = tumModullerAcik()
  const kapali = (keys: ModulKodu[]) => {
    const x = { ...tum }
    for (const k of keys) x[k] = false
    return x
  }
  return {
    yonetici: { ...tum },
    mudur: kapali(['kurumsal', 'entegrasyon']),
    muhasebeci: {
      ...kapali([
        'yapay_zeka',
        'entegrasyon',
        'kurumsal',
        'gorev',
        'whatsapp',
      ]),
      finans: true,
      musteri: true,
      ana_sayfa: true,
      satis: true,
      teklif: true,
      depo: true,
    },
    personel: {
      ...kapali([
        'kurumsal',
        'entegrasyon',
        'yapay_zeka',
        'finans',
      ]),
      ana_sayfa: true,
      musteri: true,
      satis: true,
      teklif: true,
      depo: true,
      whatsapp: true,
      gorev: true,
    },
  }
}

function varsayilanRolIslem(): Record<
  SistemRolu,
  Partial<Record<IslemIzinKodu, boolean>>
> {
  const tum = () => {
    const o: Partial<Record<IslemIzinKodu, boolean>> = {}
    for (const x of ISLEM_IZIN_LISTESI) o[x.kod] = true
    return o
  }
  const sadece = (...k: IslemIzinKodu[]) => {
    const o: Partial<Record<IslemIzinKodu, boolean>> = {}
    for (const x of ISLEM_IZIN_LISTESI) o[x.kod] = k.includes(x.kod)
    return o
  }
  return {
    yonetici: tum(),
    mudur: sadece(
      'tahsilat_kayit',
      'tahsilat_onay',
      'teklif_onay',
      'fiyat_degistir',
      'stok_duzenle',
    ),
    muhasebeci: sadece(
      'tahsilat_kayit',
      'tahsilat_onay',
      'finans_ayar',
    ),
    personel: sadece('tahsilat_kayit', 'stok_duzenle'),
  }
}

function varsayilanKullanicilar(): OrgKullanici[] {
  const now = new Date().toISOString()
  return [
    {
      id: 'u-admin',
      ad: 'Sistem yöneticisi',
      email: 'yonetici@sirket.local',
      rol: 'yonetici',
      subeId: null,
      aktif: true,
      olusturma: now,
    },
  ]
}

export function orgYonetimVarsayilan(): OrgYonetimDurumu {
  const kid = 'u-admin'
  return {
    sirket: {
      ticariUnvan: '',
      vergiNo: '',
      vergiDairesi: '',
      telefon: '',
      eposta: '',
      adres: '',
      belgeUstBaslik: '',
      logoDataUrl: '',
    },
    subeler: [
      { id: 'sb-merkez', kod: 'MRK', ad: 'Merkez' },
    ],
    kullanicilar: varsayilanKullanicilar(),
    modulGorunur: tumModullerAcik(),
    rolModul: varsayilanRolModul(),
    rolIslem: varsayilanRolIslem(),
    aktivite: [
      {
        id: crypto.randomUUID(),
        zaman: new Date().toISOString(),
        kullaniciId: kid,
        eylem: 'oturum',
        detay: 'Kurumsal yönetim modülü ilk açılış',
      },
    ],
    oturum: {
      aktifKullaniciId: kid,
      cihazEtiketi: 'Yerel tarayıcı',
    },
  }
}

export function orgYonetimOku(): OrgYonetimDurumu {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return orgYonetimVarsayilan()
    const p = JSON.parse(raw) as Partial<OrgYonetimDurumu>
    const base = orgYonetimVarsayilan()
    const modulGorunur = migrateModulHaritasi(
      p.modulGorunur as Record<string, boolean> | undefined,
      base.modulGorunur,
    )
    const rolModul = migrateRolModulTablosu(
      p.rolModul as Partial<Record<SistemRolu, Record<string, boolean>>> | undefined,
      base.rolModul,
    )
    return {
      ...base,
      ...p,
      sirket: { ...base.sirket, ...p.sirket },
      subeler: Array.isArray(p.subeler) ? p.subeler : base.subeler,
      kullanicilar: Array.isArray(p.kullanicilar)
        ? p.kullanicilar
        : base.kullanicilar,
      modulGorunur,
      rolModul,
      rolIslem: { ...base.rolIslem, ...p.rolIslem } as OrgYonetimDurumu['rolIslem'],
      aktivite: Array.isArray(p.aktivite) ? p.aktivite : base.aktivite,
      oturum: { ...base.oturum, ...p.oturum },
    }
  } catch {
    return orgYonetimVarsayilan()
  }
}

export function orgYonetimYaz(d: OrgYonetimDurumu): void {
  localStorage.setItem(KEY, JSON.stringify(d))
  window.dispatchEvent(new Event(ORG_YONETIM_GUNCELLENDI))
}

export function aktifOrgKullanicisi(
  org: OrgYonetimDurumu,
): OrgKullanici | null {
  const id = org.oturum.aktifKullaniciId
  if (!id) return null
  return org.kullanicilar.find((u) => u.id === id && u.aktif) ?? null
}

/** Global modül anahtarı + rol matrisi */
export function kullaniciModulErisir(
  org: OrgYonetimDurumu,
  kod: ModulKodu,
): boolean {
  if (!org.modulGorunur[kod]) return false
  const u = aktifOrgKullanicisi(org)
  if (!u) return false
  return !!org.rolModul[u.rol]?.[kod]
}

/**
 * Aktif kullanıcının rolüne göre işlem izni (`rolIslem` + yoksa `varsayilanRolIslem`).
 * Modül görünürlüğünden bağımsızdır; kritik ekranlar için `RequireIslem` ile birlikte kullanın.
 */
export function kullaniciIslemErisir(
  org: OrgYonetimDurumu,
  kod: IslemIzinKodu,
): boolean {
  const u = aktifOrgKullanicisi(org)
  if (!u) return false
  const taban = varsayilanRolIslem()
  const acik = org.rolIslem[u.rol]?.[kod]
  if (acik !== undefined) return !!acik
  return !!taban[u.rol]?.[kod]
}

export function aktiviteEkle(
  d: OrgYonetimDurumu,
  kullaniciId: string,
  eylem: string,
  detay: string,
): OrgYonetimDurumu {
  const kayit = {
    id: crypto.randomUUID(),
    zaman: new Date().toISOString(),
    kullaniciId,
    eylem,
    detay,
  }
  const aktivite = [kayit, ...d.aktivite].slice(0, 80)
  return { ...d, aktivite }
}
