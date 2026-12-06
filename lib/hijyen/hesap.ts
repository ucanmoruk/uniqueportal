/**
 * Hijyen Haritası — hesap kuralları.
 *
 * Tanıtım sayfasındaki örnekle BİREBİR aynı mantık
 * (Main/assets/js/hijyen-haritasi.js). Eşikler ve ağırlıklar burada tek
 * yerde tutulur; ekranlar bu fonksiyonları çağırır, kendi hesabını yapmaz.
 *
 * Canlı uygulamada seviye, yayın anında hesaplanıp HijyenSonuc.Seviye
 * alanına yazılır (limit sonradan değişse bile geçmiş seviye değişmez).
 * Önizlemede noktanın o turdaki ham değeri + o günkü limitten anında
 * hesaplanır — kural aynı.
 */
import type { Seviye, Zon } from "./types";

/** Zon ağırlıkları: ürüne yakın nokta skora daha çok ağırlık verir. */
export const ZON_AGIRLIK: Record<Zon, number> = { 1: 4, 2: 3, 3: 2, 4: 1 };

export const SEVIYE_ADI = ["Uygun", "Uyarı", "Aksiyon", "Kritik"] as const;

/**
 * Seviye rengi — YALNIZ seviye için kullanılır (başka veri serisinde değil).
 * Renk tek başına anlam taşımaz; her yerde etiket/işaret eşlik eder.
 */
export const SEVIYE_RENK = ["#15803d", "#d97706", "#ea580c", "#dc2626"] as const;
export const SEVIYE_RENK_YUMUSAK = [
  "rgba(21,128,61,0.12)",
  "rgba(217,119,6,0.14)",
  "rgba(234,88,12,0.14)",
  "rgba(220,38,38,0.14)",
] as const;

export interface NumuneTipiMeta {
  ad: string;
  birim: string;
  yontem: string;
  /** Haritadaki şekil — tip renkten bağımsız okunabilsin diye. */
  sekil: "daire" | "kare" | "baklava" | "ucgen";
}

export const TIP_META: Record<string, NumuneTipiMeta> = {
  Y: { ad: "Yüzey", birim: "kob / 25 cm²", yontem: "Swab · ISO 18593", sekil: "daire" },
  H: { ad: "Hava", birim: "kob / plak · 4 sa", yontem: "Çökelme plağı · TS EN 17141", sekil: "kare" },
  P: { ad: "Personel", birim: "kob / plak", yontem: "Temas plağı · el / eldiven", sekil: "baklava" },
  S: { ad: "Su", birim: "kob / mL", yontem: "Membran filtrasyon", sekil: "ucgen" },
};

/** Parametre bazında seviye (promo seviye() ile aynı). */
export function seviye(opts: {
  deger: number;
  uyari: number;
  aksiyon: number;
  /** Bu tur hedef mikroorganizma tespit edildi mi? */
  hedefTespit?: boolean;
  /** Bir önceki turun aynı noktadaki değeri (tekrar kuralı için). */
  oncekiDeger?: number | null;
}): Seviye {
  const { deger, uyari, aksiyon, hedefTespit, oncekiDeger } = opts;
  if (hedefTespit) return 3; // Hedef mikroorganizma → Kritik
  if (deger > aksiyon) {
    // Tekrar: art arda iki turda aksiyon aşımı → ikinci tur Kritik.
    return oncekiDeger != null && oncekiDeger > aksiyon ? 3 : 2;
  }
  return deger > uyari ? 1 : 0;
}

/**
 * Artan eğilim: son üç turda değer her seferinde yükseldiyse ve son değer
 * uyarı limitinin %80'ini geçtiyse etiket verilir (seviyeyi DEĞİŞTİRMEZ).
 * `degerler` noktanın tüm turlardaki değer dizisi, `m` bakılan tur indeksi.
 */
export function artanEgilim(degerler: number[], m: number, uyari: number): boolean {
  return (
    m >= 2 &&
    degerler[m] > degerler[m - 1] &&
    degerler[m - 1] > degerler[m - 2] &&
    degerler[m] > uyari * 0.8
  );
}

/**
 * Tesis hijyen skoru (tur bazında):
 *   skor = yuvarla(100 × (1 − Σ(w·s) / Σ(w·3)))
 * `s` noktanın seviyesi (0-3), `w` zon ağırlığı.
 */
export function skor(noktalar: { zon: Zon; seviye: Seviye }[]): number {
  let top = 0;
  let max = 0;
  for (const n of noktalar) {
    const w = ZON_AGIRLIK[n.zon];
    top += w * n.seviye;
    max += w * 3;
  }
  if (max === 0) return 100;
  return Math.round(100 * (1 - top / max));
}

/** Noktaların seviye dağılımı → [uygun, uyarı, aksiyon, kritik]. */
export function dagilim(seviyeler: Seviye[]): [number, number, number, number] {
  const d: [number, number, number, number] = [0, 0, 0, 0];
  for (const s of seviyeler) d[s]++;
  return d;
}

/** Müdahale önceliği (aksiyon kaydının varsayılanı): seviye × zon. */
const ONCELIK_MATRIS: Record<Zon, ["Rutin", ...string[]]> = {
  1: ["Rutin", "Yüksek", "Acil", "Acil"],
  2: ["Rutin", "Orta", "Yüksek", "Acil"],
  3: ["Rutin", "Orta", "Orta", "Yüksek"],
  4: ["Rutin", "Rutin", "Orta", "Yüksek"],
};

export function oncelik(zon: Zon, s: Seviye): string {
  return ONCELIK_MATRIS[zon][s];
}
