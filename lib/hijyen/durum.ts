/**
 * Hijyen Haritası — türetilmiş durum (ÖNİZLEME).
 *
 * Ham değer + limit + hedef tespiti → seviye, skor, dağılım, eğilim.
 * Ekranlar bu fonksiyonları çağırır; kural tek yerde (hesap.ts) kalır.
 */
import type { Nokta, Seviye } from "./types";
import { artanEgilim, dagilim, seviye, skor } from "./hesap";
import { DEGERLER, HEDEF, NOKTALAR, YAYINLI_TUR } from "./demo-veri";

/** Bir noktanın bir turdaki (0 tabanlı) seviyesi. */
export function noktaSeviye(noktaId: number, turIndex: number): Seviye {
  const n = NOKTALAR.find((x) => x.id === noktaId)!;
  const degerler = DEGERLER[noktaId];
  return seviye({
    deger: degerler[turIndex],
    uyari: n.uyari,
    aksiyon: n.aksiyon,
    hedefTespit: Boolean(HEDEF[noktaId]?.[turIndex]),
    oncekiDeger: turIndex > 0 ? degerler[turIndex - 1] : null,
  });
}

export function noktaArtanEgilim(noktaId: number, turIndex: number): boolean {
  const n = NOKTALAR.find((x) => x.id === noktaId)!;
  return artanEgilim(DEGERLER[noktaId], turIndex, n.uyari);
}

/** Tüm noktaların bir turdaki { nokta, seviye } listesi. */
export function turSeviyeleri(turIndex: number): { nokta: Nokta; seviye: Seviye }[] {
  return NOKTALAR.map((nokta) => ({ nokta, seviye: noktaSeviye(nokta.id, turIndex) }));
}

/** Tesis hijyen skoru (tur bazında). */
export function turSkor(turIndex: number): number {
  return skor(turSeviyeleri(turIndex).map((x) => ({ zon: x.nokta.zon, seviye: x.seviye })));
}

/** Yayınlanmış tüm turların skor serisi. */
export function skorSerisi(): number[] {
  return YAYINLI_TUR.map((_, i) => turSkor(i));
}

/** Bir turdaki seviye dağılımı [uygun, uyarı, aksiyon, kritik]. */
export function turDagilim(turIndex: number): [number, number, number, number] {
  return dagilim(turSeviyeleri(turIndex).map((x) => x.seviye));
}

/** "Açık aksiyon" göstergesi — o turda aksiyon + kritik nokta sayısı. */
export function acikAksiyonSayisi(turIndex: number): number {
  const d = turDagilim(turIndex);
  return d[2] + d[3];
}

export interface DikkatKaydi {
  nokta: Nokta;
  seviye: Seviye;
  deger: number;
  artan: boolean;
  hedef: string | null;
}

/** Dikkat isteyen noktalar: kritik → aksiyon → artan eğilim, en kötü önce. */
export function dikkatNoktalari(turIndex: number): DikkatKaydi[] {
  return turSeviyeleri(turIndex)
    .map(({ nokta, seviye }) => ({
      nokta,
      seviye,
      deger: DEGERLER[nokta.id][turIndex],
      artan: noktaArtanEgilim(nokta.id, turIndex),
      hedef: HEDEF[nokta.id]?.[turIndex] ?? null,
    }))
    .filter((k) => k.seviye >= 2 || k.artan)
    .sort((a, b) => b.seviye - a.seviye || b.deger - a.deger);
}
