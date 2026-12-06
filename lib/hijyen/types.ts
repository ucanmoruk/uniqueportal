/**
 * Hijyen Haritası — tip tanımları (ÖNİZLEME).
 *
 * Bu tipler, iç portal oturumuna iletilecek "veri sözleşmesi" belgesinin
 * önizleme karşılığıdır. Canlı uygulamada bu şekiller MySQL satırlarından
 * (Hijyen… tabloları) gelir; burada örnek tesis verisi için kullanılırlar.
 */

/** Numune alınan sabit yerin numune tipi. */
export type NumuneTipi = "Y" | "H" | "P" | "S"; // Yüzey · Hava · Personel · Su

/** Ürüne yakınlık bölgesi. 1 en kritik, 4 üretim alanı dışı. */
export type Zon = 1 | 2 | 3 | 4;

/** Hesaplanan seviye. 0 Uygun · 1 Uyarı · 2 Aksiyon · 3 Kritik. */
export type Seviye = 0 | 1 | 2 | 3;

/** Bir turun yayın durumu. Müşteri yalnız "Yayınlandı" turları görür. */
export type TurDurum =
  | "Planlandı"
  | "Numune alındı"
  | "Analizde"
  | "Yayınlandı";

/** Aksiyon (düzeltici faaliyet) kaydının yaşam döngüsü. */
export type AksiyonDurum =
  | "Açık"
  | "Müşteri yanıtladı"
  | "Doğrulama bekliyor"
  | "Kapandı";

/** Aksiyonun aciliyeti — seviye × zon matrisinden türetilir. */
export type Oncelik = "Rutin" | "Orta" | "Yüksek" | "Acil";

export interface Tesis {
  id: string;
  ad: string;
  sektor: string;
  abonelikPaketi: string;
  bazCizgisiBitisTurNo: number;
}

export interface Alan {
  id: string;
  ad: string;
  /** Kat planı üzerinde dikdörtgen (plan koordinatı, 0-960 × 0-600). */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Nokta {
  id: number;
  kod: string; // müşteriye gösterilen kısa kod, ör. "Y-01"
  ad: string;
  alanId: string;
  alanAd: string;
  tip: NumuneTipi;
  zon: Zon;
  /** Plana göre konum (0-960 × 0-600 viewBox). */
  x: number;
  y: number;
  uyari: number;
  aksiyon: number;
}

export interface Tur {
  no: number;
  ad: string; // "1. tur" gibi
  planlananTarih: string; // ISO
  numuneAlmaTarihi: string | null;
  durum: TurDurum;
  yayinTarihi: string | null;
}

/** Tek noktanın tek turdaki tek parametre sonucu — önizlemede tek sayı. */
export interface Sonuc {
  turNo: number;
  noktaId: number;
  hamDeger: string; // "4", "<1", ">300"
  sayisalDeger: number;
  birim: string;
  hedefMikroorganizma?: string | null;
  labNotu?: string | null;
}

export interface AksiyonOlay {
  kim: "laboratuvar" | "musteri";
  zaman: string; // ISO
  metin: string;
}

export interface Aksiyon {
  id: string;
  noktaId: number;
  tetikleyenTurNo: number;
  durum: AksiyonDurum;
  oncelik: Oncelik;
  kokNeden: string | null;
  yapilanIslem: string | null;
  sorumlu: string;
  hedefTarih: string | null;
  dogrulamaTurNo: number | null;
  kapanisTarihi: string | null;
  olaylar: AksiyonOlay[];
}
