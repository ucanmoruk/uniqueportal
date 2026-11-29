import { query, queryOne } from "@/lib/db-mysql";
import { isAdmin, scopeByFirma } from "@/lib/permissions";
import type { SessionUser } from "@/types/db";

export interface FaturaListItem {
  ID: number;
  "Fatura No": string;
  Tarih: Date | null;
  "Müşteri": string | null;
  Proje: string | null;
  Tutar: number;
  KDV: number;
  Toplam: number;
  Durum: string | null;
}

const FATURA_CTE = `
WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY \`Fatura No\`
    ORDER BY CASE \`Ödeme\`
      WHEN 'Ödendi' THEN 1
      WHEN 'Kısmen Ödendi' THEN 2
      WHEN 'Ödeme Bekliyor' THEN 3
      WHEN 'Proforma Onaylandı' THEN 4
      WHEN 'Proforma Reddedildi' THEN 5
      WHEN 'İptal' THEN 6
      ELSE 7
    END
  ) AS rn
  FROM VIEW_FATURA
  WHERE \`Ödeme\` IS NOT NULL AND \`Ödeme\` <> 'Fatura Kesilmedi'
)`;

const FATURA_COLS = `ID, \`Fatura No\`, Tarih, \`Müşteri\`, Proje, Tutar, KDV, Toplam, \`Ödeme\` AS Durum`;

export async function listFaturalar(
  user: SessionUser
): Promise<FaturaListItem[]> {
  if (isAdmin(user)) {
    return query<FaturaListItem>(
      `${FATURA_CTE}
       SELECT ${FATURA_COLS} FROM ranked WHERE rn = 1
       ORDER BY Tarih DESC, ID DESC`
    );
  }
  if (user.tur === "Plasiyer") {
    return query<FaturaListItem>(
      `${FATURA_CTE}
       SELECT ${FATURA_COLS} FROM ranked WHERE rn = 1 AND PlasiyerID = @pid
       ORDER BY Tarih DESC, ID DESC`,
      { pid: user.plasiyerId ?? -1 }
    );
  }
  const scope = scopeByFirma(user, "musteri-proje");
  return query<FaturaListItem>(
    `${FATURA_CTE}
     SELECT ${FATURA_COLS} FROM ranked WHERE rn = 1 AND ${scope.clause}
     ORDER BY Tarih DESC, ID DESC`,
    scope.params
  );
}

export async function getFaturaOzet(user: SessionUser) {
  if (isAdmin(user)) {
    return queryOne<{ toplam: number; odenen: number; sayi: number }>(
      `SELECT IFNULL(SUM(Toplam),0) AS toplam,
              IFNULL(SUM(Odenen_Tutar),0) AS odenen,
              COUNT(*) AS sayi FROM Fatura`
    );
  }
  return queryOne<{ toplam: number; odenen: number; sayi: number }>(
    `SELECT IFNULL(SUM(Toplam),0) AS toplam,
            IFNULL(SUM(Odenen_Tutar),0) AS odenen,
            COUNT(*) AS sayi
     FROM Fatura WHERE FaturaFirmaID = @id`,
    { id: user.id }
  );
}

export interface FaturaUrun {
  nID: number;
  EvrakNo: number | null;
  UrunAdi: string | null;
}

/** Proforma kalemi — hizmet + tutar detayı (ProformaKalem). */
export interface FaturaKalem {
  Hizmet: string | null;
  Kod: string | null;
  Miktar: number | null;
  BirimFiyat: number;
  ParaBirimi: string | null;
  Iskonto: number;
  Tutar: number;
}

/** Proforma başlığı — vergiler dahil toplamlar (ProformaBaslik). */
export interface FaturaProforma {
  ProformaNo: string | null;
  Durum: string | null;
  KdvOran: number | null;
  AraToplam: number;
  IskontoTutar: number;
  KdvTutar: number;
  GenelToplam: number;
  ParaBirimi: string | null;
}

export interface FaturaDetay {
  ID: number;
  "Fatura No": string;
  Tarih: Date | null;
  "Müşteri": string | null;
  Proje: string | null;
  Tutar: number;
  KDV: number;
  Toplam: number;
  Durum: string | null;
  urunler: FaturaUrun[];
  hizmetler: FaturaKalem[];
  proforma: FaturaProforma | null;
}

/** Müşteriye gösterilebilir (onaylı/faturalaşmış) proforma durumları. */
const ONAYLI_PROFORMA_DURUM = `('Faturalaştı', 'Onaylandı', 'Faturalandırıldı')`;

/**
 * Bir faturaya bağlı ürünleri döndürür.
 * Bağlantı: Fatura.ProformaNo = Evrak No. Çoklu-evrak proformalarda ek
 * evrak numaraları FaturaDetay satırlarından (ProformaNo / TeklifNo)
 * toplanır; hepsi NKR.Evrak_No üzerinden eşlenir.
 */
export async function getFaturaDetay(
  user: SessionUser,
  faturaId: number
): Promise<FaturaDetay | null> {
  const scope = isAdmin(user)
    ? { clause: "1 = 1", params: {} as Record<string, string | number | null> }
    : scopeByFirma(user, "musteri-proje");

  const fatura = await queryOne<{
    ID: number;
    "Fatura No": string;
    Tarih: Date | null;
    "Müşteri": string | null;
    Proje: string | null;
    Tutar: number;
    KDV: number;
    Toplam: number;
    Durum: string | null;
  }>(
    `${FATURA_CTE}
     SELECT ${FATURA_COLS} FROM ranked
     WHERE rn = 1 AND ID = @id AND ${scope.clause}
     LIMIT 1`,
    { ...scope.params, id: faturaId }
  );
  if (!fatura) return null;

  const [urunler, hizmetlerRaw, proformaRaw] = await Promise.all([
    query<FaturaUrun>(
      `WITH evraklar AS (
         SELECT CAST(f.ProformaNo AS UNSIGNED) AS evrak
           FROM Fatura f
           WHERE f.ID = @id AND f.ProformaNo REGEXP '^[0-9]+$'
         UNION
         SELECT CAST(fd.TeklifNo AS UNSIGNED)
           FROM Fatura f
           JOIN FaturaDetay fd ON fd.ProformaNo = f.ProformaNo
           WHERE f.ID = @id AND fd.TeklifNo REGEXP '^[0-9]+$'
         UNION
         SELECT CAST(fd.ProformaNo AS UNSIGNED)
           FROM Fatura f
           JOIN FaturaDetay fd ON fd.ProformaNo = f.ProformaNo
           WHERE f.ID = @id AND fd.ProformaNo REGEXP '^[0-9]+$'
       )
       SELECT DISTINCT n.ID AS nID, n.Evrak_No AS EvrakNo, n.Numune_Adi AS UrunAdi
       FROM NKR n
       JOIN evraklar e ON e.evrak = n.Evrak_No
       WHERE n.Durum = 'Aktif'
       ORDER BY n.Evrak_No, n.Numune_Adi`,
      { id: faturaId }
    ).catch(() => [] as FaturaUrun[]),
    query<{
      Hizmet: string | null;
      Kod: string | null;
      Miktar: number | null;
      BirimFiyat: string | number | null;
      ParaBirimi: string | null;
      Iskonto: string | number | null;
      Tutar: string | number | null;
    }>(
      // Haziran 2026 sonrası faturalar: proforma kalemleri.
      // Eşleşme: ProformaBaslik.EvrakNo = Fatura.ProformaNo (kullanıcı tarafından
      // doğrulandı). Eşleşmeyen (eski) faturalarda kalem gelmez — tablo gizlenir.
      `SELECT
         pk.HizmetAdi AS Hizmet,
         pk.HizmetKodu AS Kod,
         pk.Adet AS Miktar,
         pk.BirimFiyat AS BirimFiyat,
         pk.ParaBirimi AS ParaBirimi,
         pk.Iskonto AS Iskonto,
         pk.Tutar AS Tutar
       FROM Fatura f
       JOIN ProformaBaslik p ON p.EvrakNo = f.ProformaNo AND p.SilindiMi = 0
         AND p.Durum IN ${ONAYLI_PROFORMA_DURUM}
       JOIN ProformaKalem pk ON pk.ProformaID = p.ID
       WHERE f.ID = @id
       ORDER BY p.ID, pk.ID`,
      { id: faturaId }
    ).catch(() => []),
    queryOne<{
      ProformaNo: string | null;
      adet: number;
      Durum: string | null;
      KdvOran: string | number | null;
      AraToplam: string | number | null;
      IskontoTutar: string | number | null;
      KdvTutar: string | number | null;
      GenelToplam: string | number | null;
    }>(
      // Faturaya bağlı onaylı/faturalaşmış proformanın vergi dahil toplamları.
      `SELECT
         MIN(p.ProformaNo) AS ProformaNo,
         COUNT(DISTINCT p.ID) AS adet,
         MAX(p.Durum) AS Durum,
         MAX(p.KdvOran) AS KdvOran,
         COALESCE(SUM(p.AraToplam), 0) AS AraToplam,
         COALESCE(SUM(p.IskontoTutar), 0) AS IskontoTutar,
         COALESCE(SUM(p.KdvTutar), 0) AS KdvTutar,
         COALESCE(SUM(p.GenelToplam), 0) AS GenelToplam
       FROM Fatura f
       JOIN ProformaBaslik p ON p.EvrakNo = f.ProformaNo AND p.SilindiMi = 0
         AND p.Durum IN ${ONAYLI_PROFORMA_DURUM}
       WHERE f.ID = @id`,
      { id: faturaId }
    ).catch(() => null),
  ]);

  const hizmetler: FaturaKalem[] = hizmetlerRaw.map((h) => ({
    Hizmet: h.Hizmet,
    Kod: h.Kod,
    Miktar: h.Miktar != null ? Number(h.Miktar) : null,
    BirimFiyat: Number(h.BirimFiyat ?? 0),
    ParaBirimi: h.ParaBirimi,
    Iskonto: Number(h.Iskonto ?? 0),
    Tutar: Number(h.Tutar ?? 0),
  }));

  const proforma: FaturaProforma | null =
    proformaRaw && Number(proformaRaw.adet) > 0
      ? {
          ProformaNo: proformaRaw.ProformaNo,
          Durum: proformaRaw.Durum,
          KdvOran:
            proformaRaw.KdvOran != null ? Number(proformaRaw.KdvOran) : null,
          AraToplam: Number(proformaRaw.AraToplam ?? 0),
          IskontoTutar: Number(proformaRaw.IskontoTutar ?? 0),
          KdvTutar: Number(proformaRaw.KdvTutar ?? 0),
          GenelToplam: Number(proformaRaw.GenelToplam ?? 0),
          ParaBirimi: hizmetler[0]?.ParaBirimi ?? null,
        }
      : null;

  return { ...fatura, urunler, hizmetler, proforma };
}
