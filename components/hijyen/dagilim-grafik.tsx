/** Noktaların seviye dağılımı — tur bazında yığılmış sütun (ÖNİZLEME). */
import * as React from "react";
import { SEVIYE_ADI, SEVIYE_RENK } from "@/lib/hijyen/hesap";

export function DagilimGrafik({
  dagilimlar,
  toplam,
}: {
  dagilimlar: [number, number, number, number][];
  toplam: number;
}) {
  const n = dagilimlar.length;
  const W = 460;
  const H = 220;
  const L = 34;
  const R = 20;
  const T = 16;
  const B = 30;
  const gen = 30;
  const Y = (v: number) => T + (1 - v / toplam) * (H - T - B);
  const X = (i: number) => L + 24 + (i * (W - L - R - 48)) / (n - 1);

  const isaretler = [0, Math.round(toplam / 3), Math.round((2 * toplam) / 3), toplam];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Turlara göre noktaların seviye dağılımı">
      {isaretler.map((t, k) => (
        <g key={k}>
          <line x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} stroke="var(--border)" strokeWidth={t === 0 ? 1.2 : 0.8} strokeDasharray={t === 0 ? "" : "3 3"} />
          <text x={L - 8} y={Y(t) + 3} textAnchor="end" fontSize="10" fill="var(--muted-foreground)">
            {t}
          </text>
        </g>
      ))}
      {dagilimlar.map((d, i) => {
        let alt = 0;
        return (
          <g key={i}>
            {d.map((adet, s) => {
              if (!adet) return null;
              const y1 = Y(alt + adet);
              const y0 = Y(alt);
              alt += adet;
              return (
                <rect key={s} x={X(i) - gen / 2} y={y1 + 1} width={gen} height={Math.max(1, y0 - y1 - 2)} fill={SEVIYE_RENK[s]}>
                  <title>{`${i + 1}. tur · ${SEVIYE_ADI[s]}: ${adet} nokta`}</title>
                </rect>
              );
            })}
            <text x={X(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">
              {i + 1}. tur
            </text>
          </g>
        );
      })}
    </svg>
  );
}
