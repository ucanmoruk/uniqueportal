import { query, queryOne } from "@/lib/db-mysql";
import { isAdmin } from "@/lib/permissions";
import type { SessionUser } from "@/types/db";
import { listManuelUrunRaporlari } from "@/lib/repositories/rapor";

/* ------------------------------------------------------------------ *
 * Ürün Takibi — NKR (Numune Kabul Raporu) merkezli ürün görünümü.
 *
 *   NKR              → her satır bir kabul edilen ürün/numune
 *   NKR_RaporOnay    → raporun yayın durumu + dış rapor kodu
 *   NumuneX1 + StokAnalizListesi → ürüne atanan testler + terminler
 *   NKR_LabKabul + NumuneDetay   → numune kabul detayları
 *   ng_public_NumuneFotoBlob     → ürün fotoğrafı (RaporID = NKR.ID)
 * ------------------------------------------------------------------ */

const RAPOR_ONAY_DURUMLARI = `('Onaylandı', 'Yayınlandı', 'Raporlandı')`;

/** Yayınlanmış dış rapor kodu alt-sorgusu (müşteriye gösterilebilir). */
const RAPOR_KODU_SUB = `(
  SELECT o.DisRaporKodu FROM NKR_RaporOnay o
  WHERE o.NkrID = n.ID
    AND o.Durum IN ${RAPOR_ONAY_DURUMLARI}
    AND o.DisRaporKodu IS NOT NULL AND TRIM(o.DisRaporKodu) <> ''
  ORDER BY o.ID DESC LIMIT 1
)`;

/** Rapor yayınlandı mı? (yayınlanmadıysa iç rapor no gizlenir) */
const YAYINLANDI_SUB = `EXISTS (
  SELECT 1 FROM NKR_RaporOnay o
  WHERE o.NkrID = n.ID
    AND o.Durum IN ${RAPOR_ONAY_DURUMLARI}
    AND o.YayinUrl IS NOT NULL AND TRIM(o.YayinUrl) <> ''
)`;

const FOTO_SUB = `EXISTS (
  SELECT 1 FROM ng_public_NumuneFotoBlob b WHERE b.RaporID = n.ID
)`;

/**
 * Ürün durumu — rapor/analiz yaşam döngüsü.
 * Not: "Ödeme Bekliyor" gibi finansal durumlar faturayla ürün arasında
 * güvenilir bir bağ bulunmadığı için burada gösterilmez.
 */
const DURUM_EXPR = `CASE
  WHEN ${YAYINLANDI_SUB} THEN 'Raporlandı'
  ELSE COALESCE(NULLIF(TRIM(n.Rapor_Durumu), ''), 'Analiz Aşamasında')
END`;

interface Scope {
  clause: string;
  params: Record<string, number>;
}

/**
 * NKR tablosu (alias `n`, Firma join `f`) için kapsam filtresi.
 *  - Admin        → tümü
 *  - Plasiyer     → kendi firmaları (f.PlasiyerID)
 *  - Proje (danışman) → kendi numuneleri VEYA NumuneDetay.ProjeID üzerinden
 *                        kendisine bağlı müşteri numuneleri
 *  - Müşteri/diğer → yalnız kendi numuneleri (n.Firma_ID)
 * null → erişim yok (boş sonuç).
 */
function urunScope(user: SessionUser): Scope | null {
  if (isAdmin(user)) return { clause: "1 = 1", params: {} };

  if (user.tur === "Plasiyer") {
    if (user.plasiyerId == null) return null;
    return { clause: "f.PlasiyerID = @pid", params: { pid: user.plasiyerId } };
  }

  if (user.tur === "Proje") {
    return {
      clause:
        "(n.Firma_ID = @uid OR EXISTS (SELECT 1 FROM NumuneDetay d WHERE d.RaporID = n.ID AND d.ProjeID = @uid))",
      params: { uid: user.id },
    };
  }

  // Müşteri / diğer
  return { clause: "n.Firma_ID = @uid", params: { uid: user.id } };
}

export interface UrunListItem {
  nID: number;
  EvrakNo: number | null;
  IcRaporNo: number | null;
  /** Yayınlanmış dış rapor kodu (yoksa null). */
  RaporKodu: string | null;
  /** Rapor yayınlandı mı — false ise iç rapor no gösterilmez. */
  Yayinlandi: boolean;
  UrunAdi: string | null;
  Firma: string | null;
  Tur: string | null;
  Durum: string | null;
  Kabul: Date | null;
  HasFoto: boolean;
}

export async function listUrunler(user: SessionUser): Promise<UrunListItem[]> {
  const scope = urunScope(user);
  if (!scope) return [];

  const rows = await query<{
    nID: number;
    EvrakNo: number | null;
    IcRaporNo: number | null;
    RaporKodu: string | null;
    Yayinlandi: number;
    UrunAdi: string | null;
    Firma: string | null;
    Tur: string | null;
    Durum: string | null;
    Kabul: Date | null;
    HasFoto: number;
  }>(
    `SELECT
       n.ID            AS nID,
       n.Evrak_No      AS EvrakNo,
       n.RaporNo       AS IcRaporNo,
       ${RAPOR_KODU_SUB} AS RaporKodu,
       ${YAYINLANDI_SUB} AS Yayinlandi,
       n.Numune_Adi    AS UrunAdi,
       f.Firma_Adi     AS Firma,
       n.Tur           AS Tur,
       ${DURUM_EXPR}   AS Durum,
       n.Tarih         AS Kabul,
       ${FOTO_SUB}     AS HasFoto
     FROM NKR n
     LEFT JOIN Firma f ON f.ID = n.Firma_ID
     WHERE n.Durum = 'Aktif' AND ${scope.clause}
     ORDER BY n.Tarih DESC, n.ID DESC
     LIMIT 500`,
    scope.params
  );

  return rows.map((r) => ({
    nID: r.nID,
    EvrakNo: r.EvrakNo,
    IcRaporNo: r.IcRaporNo,
    RaporKodu: r.RaporKodu,
    Yayinlandi: Boolean(Number(r.Yayinlandi)),
    UrunAdi: r.UrunAdi,
    Firma: r.Firma,
    Tur: r.Tur,
    Durum: r.Durum,
    Kabul: r.Kabul,
    HasFoto: Boolean(Number(r.HasFoto)),
  }));
}

export interface UrunKabulDetay {
  KabulTarihi: Date | null;
  KabulEdenAd: string | null;
  RaporFormati: string | null;
  Notlar: string | null;
}

export interface UrunNumuneDetay {
  Marka: string | null;
  Model: string | null;
  SeriNo: string | null;
  BasvuruNo: string | null;
  UretimTarihi: string | null;
  SKT: string | null;
  Miktar: string | null;
  Birim: string | null;
  AliciFirma: string | null;
}

export interface UrunTest {
  x1: number;
  Test: string | null;
  Method: string | null;
  Termin: Date | null;
  SonucTarihi: Date | null;
  Durum: string | null;
}

export interface UrunRapor {
  onayId: number | null;
  RaporKodu: string | null;
  RaporFormati: string | null;
  YayinTarihi: Date | null;
  /** Belge proxy linki (NKR için negatif onay ID, manuel belge için pozitif ID). */
  belgeId: number;
}

export interface UrunDetay {
  nID: number;
  EvrakNo: number | null;
  IcRaporNo: number | null;
  RaporKodu: string | null;
  Yayinlandi: boolean;
  UrunAdi: string | null;
  UrunAdiEn: string | null;
  Tur: string | null;
  Grup: string | null;
  Barkod: string | null;
  Adet: string | null;
  Kabul: Date | null;
  Firma: string | null;
  FirmaYetkili: string | null;
  fotoSayisi: number;
  kabul: UrunKabulDetay | null;
  numune: UrunNumuneDetay | null;
  testler: UrunTest[];
  raporlar: UrunRapor[];
}

export async function getUrunDetay(
  user: SessionUser,
  nID: number
): Promise<UrunDetay | null> {
  const scope = urunScope(user);
  if (!scope) return null;

  const urun = await queryOne<{
    nID: number;
    EvrakNo: number | null;
    IcRaporNo: number | null;
    RaporKodu: string | null;
    Yayinlandi: number;
    UrunAdi: string | null;
    UrunAdiEn: string | null;
    Tur: string | null;
    Grup: string | null;
    Barkod: string | null;
    Adet: string | null;
    Kabul: Date | null;
    Firma: string | null;
    FirmaYetkili: string | null;
    fotoSayisi: number;
  }>(
    `SELECT
       n.ID AS nID, n.Evrak_No AS EvrakNo, n.RaporNo AS IcRaporNo,
       ${RAPOR_KODU_SUB} AS RaporKodu,
       ${YAYINLANDI_SUB} AS Yayinlandi,
       n.Numune_Adi AS UrunAdi, n.Numune_Adi_En AS UrunAdiEn,
       n.Tur AS Tur, n.Grup AS Grup, n.Barkod AS Barkod, n.Adet AS Adet,
       n.Tarih AS Kabul,
       f.Firma_Adi AS Firma, f.Yetkili AS FirmaYetkili,
       (SELECT COUNT(*) FROM ng_public_NumuneFotoBlob b WHERE b.RaporID = n.ID) AS fotoSayisi
     FROM NKR n
     LEFT JOIN Firma f ON f.ID = n.Firma_ID
     WHERE n.ID = @id AND n.Durum = 'Aktif' AND ${scope.clause}
     LIMIT 1`,
    { ...scope.params, id: nID }
  );

  if (!urun) return null;

  const [kabulRows, numuneRows, testler, raporRows, manuelRaporlar] = await Promise.all([
    query<UrunKabulDetay>(
      `SELECT KabulTarihi, KabulEdenAd, RaporFormati, Notlar
       FROM NKR_LabKabul WHERE NkrID = @id
       ORDER BY KabulTarihi ASC, ID ASC`,
      { id: nID }
    ).catch(() => []),
    query<UrunNumuneDetay>(
      `SELECT
         COALESCE(NULLIF(TRIM(Marka), ''), MarkaEx) AS Marka,
         Model, SeriNo, BasvuruNo, UretimTarihi, SKT,
         COALESCE(NULLIF(TRIM(MiktarEx), ''), CAST(Miktar AS CHAR)) AS Miktar,
         Birim, AliciFirma
       FROM NumuneDetay WHERE RaporID = @id ORDER BY ID LIMIT 1`,
      { id: nID }
    ).catch(() => []),
    query<{
      x1: number;
      Test: string | null;
      Method: string | null;
      Termin: Date | null;
      SonucTarihi: Date | null;
      Durum: string | null;
    }>(
      `SELECT
         x.ID AS x1,
         sa.Ad AS Test,
         sa.Method AS Method,
         x.Termin AS Termin,
         x.SonucKayitTarihi AS SonucTarihi,
         x.HizmetDurum AS Durum
       FROM NumuneX1 x
       LEFT JOIN StokAnalizListesi sa ON sa.ID = x.AnalizID
       WHERE x.RaporID = @id
       ORDER BY x.Termin ASC, x.ID ASC`,
      { id: nID }
    ).catch(() => []),
    query<{
      onayId: number;
      DisRaporKodu: string | null;
      RaporFormati: string | null;
      YayinTarihi: Date | null;
    }>(
      `SELECT o.ID AS onayId, o.DisRaporKodu, o.RaporFormati, o.YayinTarihi
       FROM NKR_RaporOnay o
       WHERE o.NkrID = @id
         AND o.YayinUrl IS NOT NULL AND TRIM(o.YayinUrl) <> ''
         AND o.Durum IN ${RAPOR_ONAY_DURUMLARI}
       ORDER BY o.YayinTarihi DESC, o.ID DESC`,
      { id: nID }
    ).catch(() => []),
    listManuelUrunRaporlari(user, nID),
  ]);

  return {
    nID: urun.nID,
    EvrakNo: urun.EvrakNo,
    IcRaporNo: urun.IcRaporNo,
    RaporKodu: urun.RaporKodu,
    Yayinlandi: Boolean(Number(urun.Yayinlandi)),
    UrunAdi: urun.UrunAdi,
    UrunAdiEn: urun.UrunAdiEn,
    Tur: urun.Tur,
    Grup: urun.Grup,
    Barkod: urun.Barkod,
    Adet: urun.Adet,
    Kabul: urun.Kabul,
    Firma: urun.Firma,
    FirmaYetkili: urun.FirmaYetkili,
    fotoSayisi: Number(urun.fotoSayisi) || 0,
    kabul: kabulRows[0] ?? null,
    numune: numuneRows[0] ?? null,
    testler,
    raporlar: [...raporRows.map((r) => ({
      onayId: r.onayId,
      RaporKodu: r.DisRaporKodu?.trim() || null,
      RaporFormati: r.RaporFormati,
      YayinTarihi: r.YayinTarihi,
      belgeId: -r.onayId, // negatif id → /api/belge NKR raporunu proxy'ler
    })), ...manuelRaporlar.map((r) => ({
      onayId: null,
      RaporKodu: r.RaporID?.trim() || String(r["Dosya No"] ?? r["Dosya Adı"] ?? "Rapor"),
      RaporFormati: r["Dosya Türü"],
      YayinTarihi: r.Tarih,
      belgeId: r.ID,
    }))].sort((a, b) =>
      (b.YayinTarihi ? new Date(b.YayinTarihi).getTime() : 0) -
      (a.YayinTarihi ? new Date(a.YayinTarihi).getTime() : 0)
    ),
  };
}

/**
 * Ürün fotoğrafını (erişim kontrollü) döndürür.
 * `index` ile birden fazla görselden N'incisi servislenir (ileride ürün başına
 * birden çok foto eklenebilir). Şu an genelde tek foto vardır (index 0).
 */
export async function getUrunFoto(
  user: SessionUser,
  nID: number,
  index = 0
): Promise<{ data: Buffer; mime: string } | null> {
  const scope = urunScope(user);
  if (!scope) return null;

  const erisim = await queryOne<{ ok: number }>(
    `SELECT 1 AS ok FROM NKR n
     LEFT JOIN Firma f ON f.ID = n.Firma_ID
     WHERE n.ID = @id AND n.Durum = 'Aktif' AND ${scope.clause}
     LIMIT 1`,
    { ...scope.params, id: nID }
  );
  if (!erisim) return null;

  // offset güvenli bir tam sayı — placeholder değil, doğrudan gömülüyor.
  const offset = Number.isInteger(index) && index >= 0 ? index : 0;
  const foto = await queryOne<{ FotoData: Buffer; MimeType: string | null }>(
    `SELECT FotoData, MimeType FROM ng_public_NumuneFotoBlob
     WHERE RaporID = @id ORDER BY UpdatedAt ASC, RaporID ASC LIMIT 1 OFFSET ${offset}`,
    { id: nID }
  );
  if (!foto?.FotoData) return null;

  return {
    data: Buffer.isBuffer(foto.FotoData)
      ? foto.FotoData
      : Buffer.from(foto.FotoData),
    mime: foto.MimeType?.trim() || "image/jpeg",
  };
}
