/**
 * Hijyen Haritası — örnek tesis tohum verisi (ÖNİZLEME, temsili).
 *
 * Tanıtım sayfasındaki örnek tesisin birebir karşılığı: 24 nokta, 6 tur.
 * Değerler, limitler ve notlar gerçek bir müşteriye ait DEĞİLDİR.
 * Canlı uygulamada bu veri HijyenTur/HijyenSonuc tablolarından gelir ve
 * firma filtresiyle sunucu tarafında sınırlanır.
 */
import type { Alan, Aksiyon, Nokta, NumuneTipi, Sonuc, Tesis, Tur, Zon } from "./types";
import { TIP_META } from "./hesap";

export const TESIS: Tesis = {
  id: "demo-tesis",
  ad: "Örnek Kozmetik Dolum Tesisi",
  sektor: "Kozmetik üretimi",
  abonelikPaketi: "Harita 24",
  bazCizgisiBitisTurNo: 3,
};

/** Kat planındaki odalar (0-960 × 0-600 viewBox). */
export const ALANLAR: Alan[] = [
  { id: "a-pgiris", ad: "Personel girişi", x: 20, y: 20, w: 200, h: 150 },
  { id: "a-tartim", ad: "Tartım", x: 240, y: 20, w: 200, h: 170 },
  { id: "a-yikama", ad: "Yıkama", x: 460, y: 20, w: 220, h: 170 },
  { id: "a-mamul", ad: "Mamul deposu", x: 700, y: 20, w: 240, h: 170 },
  { id: "a-hammadde", ad: "Hammadde deposu", x: 20, y: 190, w: 200, h: 190 },
  { id: "a-safsu", ad: "Saf su", x: 20, y: 400, w: 200, h: 180 },
  { id: "a-uretim", ad: "Üretim", x: 240, y: 210, w: 330, h: 370 },
  { id: "a-dolum", ad: "Dolum", x: 590, y: 210, w: 350, h: 220 },
  { id: "a-ambalaj", ad: "Ambalajlama", x: 590, y: 450, w: 350, h: 130 },
];

const ALAN_AD_ID: Record<string, string> = Object.fromEntries(
  ALANLAR.map((a) => [a.ad, a.id])
);

/** [id, ad, alanAd, x, y, tip, zon, uyarı, aksiyon, 6 tur değeri] */
type HamNokta = [
  number, string, string, number, number, NumuneTipi, Zon, number, number, number[]
];

const HAM: HamNokta[] = [
  [1, "Dolum nozülü", "Dolum", 700, 318, "Y", 1, 10, 25, [32, 41, 18, 9, 6, 4]],
  [2, "Dolum haznesi iç yüzeyi", "Dolum", 800, 318, "Y", 1, 10, 25, [12, 14, 8, 5, 6, 3]],
  [3, "Karıştırma kazanı iç yüzeyi", "Üretim", 330, 330, "Y", 1, 10, 25, [6, 4, 7, 5, 3, 4]],
  [4, "Transfer hortumu bağlantısı", "Üretim", 538, 330, "Y", 1, 10, 25, [22, 28, 30, 14, 8, 7]],
  [5, "Dolum makinesi dış gövdesi", "Dolum", 880, 372, "Y", 2, 25, 50, [18, 20, 15, 12, 14, 10]],
  [6, "Kazan kapağı ve tutamak", "Üretim", 470, 330, "Y", 2, 25, 50, [30, 22, 18, 16, 12, 14]],
  [7, "Terazi tablası", "Tartım", 340, 112, "Y", 2, 25, 50, [14, 16, 12, 28, 13, 11]],
  [8, "Üretim zemini (kazan altı)", "Üretim", 296, 528, "Y", 3, 50, 100, [60, 48, 52, 40, 35, 30]],
  [9, "Dolum odası gideri", "Dolum", 640, 400, "Y", 3, 50, 100, [140, 160, 90, 70, 45, 38]],
  [10, "Ambalaj bandı", "Ambalajlama", 765, 518, "Y", 3, 50, 100, [35, 30, 44, 38, 56, 62]],
  [11, "Soyunma odası kapı kolu", "Personel girişi", 186, 122, "Y", 4, 100, 200, [80, 95, 70, 110, 85, 60]],
  [12, "Hammadde rafı", "Hammadde deposu", 92, 292, "Y", 4, 100, 200, [40, 55, 48, 36, 50, 42]],
  [13, "Tartım odası havası", "Tartım", 402, 62, "H", 2, 25, 50, [12, 14, 10, 9, 11, 8]],
  [14, "Üretim alanı havası", "Üretim", 400, 250, "H", 2, 25, 50, [28, 22, 19, 17, 15, 16]],
  [15, "Dolum odası havası", "Dolum", 790, 250, "H", 2, 15, 30, [18, 16, 9, 8, 7, 9]],
  [16, "Ambalajlama havası", "Ambalajlama", 900, 484, "H", 3, 40, 80, [20, 24, 22, 19, 23, 21]],
  [17, "Dolum operatörü eldiveni", "Dolum", 752, 376, "P", 1, 10, 25, [14, 8, 6, 12, 5, 4]],
  [18, "Üretim operatörü eli", "Üretim", 480, 446, "P", 2, 20, 50, [34, 26, 18, 22, 15, 12]],
  [19, "Tartım personeli eli", "Tartım", 284, 158, "P", 2, 20, 50, [16, 58, 14, 12, 10, 13]],
  [20, "Saf su · üretim kullanım noktası", "Üretim", 262, 420, "S", 1, 50, 100, [64, 120, 85, 30, 18, 12]],
  [21, "Saf su · tank çıkışı", "Saf su", 160, 490, "S", 2, 50, 100, [22, 40, 35, 14, 10, 8]],
  [22, "Saf su · dolum hattı beslemesi", "Dolum", 622, 250, "S", 1, 50, 100, [30, 70, 48, 20, 12, 15]],
  [23, "Yıkama lavabosu çevresi", "Yıkama", 570, 112, "Y", 3, 50, 100, [70, 64, 58, 40, 36, 44]],
  [24, "Mamul deposu zemini", "Mamul deposu", 820, 112, "Y", 4, 100, 200, [60, 75, 50, 66, 58, 49]],
];

/** Numune tipine göre artan kod (Y-01, H-01, P-01, S-01 …). */
function kodlar(): Record<number, string> {
  const sayac: Record<NumuneTipi, number> = { Y: 0, H: 0, P: 0, S: 0 };
  const out: Record<number, string> = {};
  for (const h of HAM) {
    const tip = h[5];
    sayac[tip] += 1;
    out[h[0]] = `${tip}-${String(sayac[tip]).padStart(2, "0")}`;
  }
  return out;
}
const KOD = kodlar();

export const NOKTALAR: Nokta[] = HAM.map((h) => ({
  id: h[0],
  kod: KOD[h[0]],
  ad: h[1],
  alanId: ALAN_AD_ID[h[2]],
  alanAd: h[2],
  tip: h[5],
  zon: h[6],
  x: h[3],
  y: h[4],
  uyari: h[7],
  aksiyon: h[8],
}));

/** noktaId → turIndex(0 tabanlı) → sayısal değer. */
export const DEGERLER: Record<number, number[]> = Object.fromEntries(
  HAM.map((h) => [h[0], h[9]])
);

/** Hedef mikroorganizma tespiti: noktaId → turIndex → tür. */
export const HEDEF: Record<number, Record<number, string>> = {
  1: { 1: "P. aeruginosa" },
  9: { 1: "P. aeruginosa" },
  19: { 1: "S. aureus" },
  20: { 1: "B. cepacia kompleksi" },
};

/** Laboratuvar/nokta notları: noktaId → turIndex → metin. */
export const NOT: Record<number, Record<number, string>> = {
  1: {
    0: "Baz çizgisi turunda aksiyon limitinin üzerinde. Temizlik prosedürü gözden geçirilecek.",
    1: "Saf su hattındaki bulguyla aynı ay. Nozül sökülerek temizlendi, çevresinden ek numune alındı.",
    2: "Sökümlü temizlik prosedüre eklendi. Doğrulama numunesi uyarı bandına indi.",
    5: "Dört aydır uyarı limitinin altında. Nokta sabit izlemede tutuluyor.",
  },
  4: {
    2: "Conta değiştirildi, bağlantı temizlik sonrası kurutma adımına alındı. Çevre noktalardan ek numune planlandı.",
    3: "Değişiklikten sonraki ilk tur: uyarı bandına geriledi.",
  },
  7: { 3: "Tek seferlik sapma. Önceki ve sonraki aylar normal; izlemeye devam." },
  9: {
    0: "Giderler beklenen sıcak nokta. Aksiyon limitinin üzerinde.",
    1: "Gider dezenfeksiyon sıklığı artırıldı; çevre zeminden ek numune alındı.",
    4: "İki ay üst üste düşüş; uyarı limitinin altına indi.",
  },
  10: {
    4: "Uyarı limiti aşıldı. Bant temizlik sıklığı kontrol ediliyor.",
    5: "Son üç turda artan eğilim. Aksiyon limitine gelmeden bant yüzeyi için düzeltici faaliyet açıldı.",
  },
  19: {
    1: "El hijyeni eğitimi yenilendi, eldiven kullanımı tartımda zorunlu hale getirildi.",
    2: "Eğitim sonrası ilk tur: uyarı limitinin altında.",
  },
  20: {
    1: "Saf su hattı sanitasyonu yapıldı; kullanım noktalarından ek numune alındı.",
    2: "Sanitasyon sonrası sayım düştü, hedef mikroorganizma tespit edilmedi. Uyarı bandında.",
    3: "Sanitasyon periyodu kısaltıldı. Uyarı limitinin altında.",
  },
  22: {
    1: "Üretim kullanım noktasıyla aynı hat. Hat sanitasyonu sonrası yeniden numune planlandı.",
  },
};

/** Altı yayınlanmış tur + bir planlı tur. Müşteri yalnız yayınlanmışları görür. */
export const TURLAR: Tur[] = [
  { no: 1, ad: "1. tur", planlananTarih: "2026-06-10", numuneAlmaTarihi: "2026-06-10", durum: "Yayınlandı", yayinTarihi: "2026-06-16" },
  { no: 2, ad: "2. tur", planlananTarih: "2026-07-08", numuneAlmaTarihi: "2026-07-08", durum: "Yayınlandı", yayinTarihi: "2026-07-14" },
  { no: 3, ad: "3. tur", planlananTarih: "2026-08-12", numuneAlmaTarihi: "2026-08-12", durum: "Yayınlandı", yayinTarihi: "2026-08-18" },
  { no: 4, ad: "4. tur", planlananTarih: "2026-09-09", numuneAlmaTarihi: "2026-09-09", durum: "Yayınlandı", yayinTarihi: "2026-09-15" },
  { no: 5, ad: "5. tur", planlananTarih: "2026-10-07", numuneAlmaTarihi: "2026-10-07", durum: "Yayınlandı", yayinTarihi: "2026-10-13" },
  { no: 6, ad: "6. tur", planlananTarih: "2026-11-11", numuneAlmaTarihi: "2026-11-11", durum: "Yayınlandı", yayinTarihi: "2026-11-17" },
  { no: 7, ad: "7. tur", planlananTarih: "2026-12-15", numuneAlmaTarihi: null, durum: "Planlandı", yayinTarihi: null },
];

/** Yayınlanmış tur sayısı — ekranların üst sınırı. */
export const YAYINLI_TUR = TURLAR.filter((t) => t.durum === "Yayınlandı");

/** Bir noktanın bir turdaki Sonuc satırı (önizleme). */
export function sonuc(noktaId: number, turIndex: number): Sonuc {
  const n = NOKTALAR.find((x) => x.id === noktaId)!;
  const deger = DEGERLER[noktaId][turIndex];
  return {
    turNo: turIndex + 1,
    noktaId,
    hamDeger: String(deger),
    sayisalDeger: deger,
    birim: TIP_META[n.tip].birim,
    hedefMikroorganizma: HEDEF[noktaId]?.[turIndex] ?? null,
    labNotu: NOT[noktaId]?.[turIndex] ?? null,
  };
}

/**
 * Düzeltici faaliyet kayıtları (örnek). Canlı uygulamada HijyenAksiyon
 * tablosundan gelir; burada tanıtım anlatısına uygun, temsili kayıtlardır.
 */
export const AKSIYONLAR: Aksiyon[] = [
  {
    id: "AK-26-0001",
    noktaId: 1,
    tetikleyenTurNo: 2,
    durum: "Kapandı",
    oncelik: "Acil",
    kokNeden: "Nozül iç yüzeyinde biyofilm; saf su hattı bulgusuyla eş zamanlı P. aeruginosa tespiti.",
    yapilanIslem: "Nozül söküldü, sökümlü temizlik + dezenfeksiyon uygulandı; prosedüre sökümlü temizlik adımı eklendi.",
    sorumlu: "Üretim / Kalite",
    hedefTarih: "2026-07-25",
    dogrulamaTurNo: 3,
    kapanisTarihi: "2026-08-18",
    olaylar: [
      { kim: "laboratuvar", zaman: "2026-07-14", metin: "2. tur sonucunda nozülde P. aeruginosa tespit edildi; aksiyon açıldı." },
      { kim: "musteri", zaman: "2026-07-18", metin: "Nozül sökülerek temizlendi, çevresinden ek numune alınması talep edildi." },
      { kim: "laboratuvar", zaman: "2026-08-18", metin: "3. tur doğrulama numunesi uyarı bandına indi, hedef tür saptanmadı. Kayıt kapatıldı." },
    ],
  },
  {
    id: "AK-26-0002",
    noktaId: 20,
    tetikleyenTurNo: 2,
    durum: "Kapandı",
    oncelik: "Acil",
    kokNeden: "Saf su dağıtım hattında B. cepacia kompleksi; kullanım noktasında yük artışı.",
    yapilanIslem: "Saf su hattı sanitasyonu yapıldı, sanitasyon periyodu kısaltıldı; kullanım noktalarından ek numune alındı.",
    sorumlu: "Teknik / Kalite",
    hedefTarih: "2026-07-28",
    dogrulamaTurNo: 3,
    kapanisTarihi: "2026-08-18",
    olaylar: [
      { kim: "laboratuvar", zaman: "2026-07-14", metin: "2. tur su kullanım noktasında B. cepacia kompleksi; aksiyon açıldı." },
      { kim: "musteri", zaman: "2026-07-20", metin: "Hat sanitasyonu tamamlandı, periyot kısaltıldı." },
      { kim: "laboratuvar", zaman: "2026-08-18", metin: "3. turda sayım uyarı limitinin altına indi, hedef tür saptanmadı. Kapandı." },
    ],
  },
  {
    id: "AK-26-0003",
    noktaId: 19,
    tetikleyenTurNo: 2,
    durum: "Kapandı",
    oncelik: "Acil",
    kokNeden: "Tartım personeli elinde S. aureus; el hijyeni/eldiven uygulamasında sapma.",
    yapilanIslem: "El hijyeni eğitimi yenilendi, tartımda eldiven kullanımı zorunlu hale getirildi.",
    sorumlu: "Kalite / İK",
    hedefTarih: "2026-07-26",
    dogrulamaTurNo: 3,
    kapanisTarihi: "2026-08-18",
    olaylar: [
      { kim: "laboratuvar", zaman: "2026-07-14", metin: "2. tur personel elinde S. aureus; aksiyon açıldı." },
      { kim: "musteri", zaman: "2026-07-19", metin: "Eğitim yenilendi, eldiven kullanımı zorunlu hale getirildi." },
      { kim: "laboratuvar", zaman: "2026-08-18", metin: "3. tur sonucu uyarı limitinin altında. Kapandı." },
    ],
  },
  {
    id: "AK-26-0004",
    noktaId: 4,
    tetikleyenTurNo: 3,
    durum: "Kapandı",
    oncelik: "Acil",
    kokNeden: "Transfer hortumu bağlantısında conta aşınması; iki tur üst üste aksiyon aşımı (tekrar → kritik).",
    yapilanIslem: "Conta değiştirildi, bağlantı temizlik sonrası kurutma adımına alındı.",
    sorumlu: "Bakım / Üretim",
    hedefTarih: "2026-08-30",
    dogrulamaTurNo: 4,
    kapanisTarihi: "2026-09-15",
    olaylar: [
      { kim: "laboratuvar", zaman: "2026-08-18", metin: "3. turda ardışık aksiyon aşımı → kritik. Aksiyon açıldı." },
      { kim: "musteri", zaman: "2026-08-25", metin: "Conta değiştirildi, kurutma adımı eklendi." },
      { kim: "laboratuvar", zaman: "2026-09-15", metin: "4. tur uyarı bandına geriledi. Kapandı." },
    ],
  },
  {
    id: "AK-26-0005",
    noktaId: 9,
    tetikleyenTurNo: 2,
    durum: "Kapandı",
    oncelik: "Yüksek",
    kokNeden: "Dolum odası giderinde P. aeruginosa ve yüksek sayım; gider beklenen sıcak nokta.",
    yapilanIslem: "Gider dezenfeksiyon sıklığı artırıldı, çevre zeminden ek numune alındı.",
    sorumlu: "Temizlik / Kalite",
    hedefTarih: "2026-08-10",
    dogrulamaTurNo: 5,
    kapanisTarihi: "2026-10-13",
    olaylar: [
      { kim: "laboratuvar", zaman: "2026-07-14", metin: "2. turda giderde P. aeruginosa; aksiyon açıldı." },
      { kim: "musteri", zaman: "2026-07-22", metin: "Dezenfeksiyon sıklığı artırıldı." },
      { kim: "laboratuvar", zaman: "2026-10-13", metin: "İki tur üst üste düşüş, uyarı limitinin altına indi. Kapandı." },
    ],
  },
  {
    id: "AK-26-0006",
    noktaId: 10,
    tetikleyenTurNo: 6,
    durum: "Doğrulama bekliyor",
    oncelik: "Orta",
    kokNeden: "Ambalaj bandı yüzeyinde son üç turda artan eğilim (38 → 56 → 62); aksiyon limitine gelmeden.",
    yapilanIslem: "Bant temizlik sıklığı artırıldı; bir sonraki turda doğrulama numunesi planlandı.",
    sorumlu: "Ambalaj / Kalite",
    hedefTarih: "2026-12-15",
    dogrulamaTurNo: null,
    kapanisTarihi: null,
    olaylar: [
      { kim: "laboratuvar", zaman: "2026-10-13", metin: "5. turda uyarı limiti aşıldı; eğilim izlemeye alındı." },
      { kim: "laboratuvar", zaman: "2026-11-17", metin: "6. turda artan eğilim sürüyor. Aksiyon limitine gelmeden düzeltici faaliyet açıldı." },
      { kim: "musteri", zaman: "2026-11-21", metin: "Bant temizlik sıklığı artırıldı; 7. turda doğrulama bekleniyor." },
    ],
  },
];
