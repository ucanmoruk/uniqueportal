/** Nokta trend grafiği — limit çizgileriyle, tek eksen (ÖNİZLEME). */
import * as React from "react";
import { SEVIYE_RENK, TIP_META } from "@/lib/hijyen/hesap";
import type { NumuneTipi, Seviye } from "@/lib/hijyen/types";

export function TrendGrafik({
  degerler,
  seviyeler,
  uyari,
  aksiyon,
  tip,
  seciliTur,
  onSelect,
}: {
  degerler: number[];
  seviyeler: Seviye[];
  uyari: number;
  aksiyon: number;
  tip: NumuneTipi;
  seciliTur: number;
  onSelect?: (i: number) => void;
}) {
  const n = degerler.length;
  const W = 460;
  const H = 210;
  const L = 34;
  const R = 86;
  const T = 20;
  const B = 28;
  const ymax = Math.max(aksiyon * 1.25, Math.max(...degerler) * 1.12, 1);
  const X = (i: number) => (n <= 1 ? L : L + (i * (W - L - R)) / (n - 1));
  const Y = (v: number) => T + (1 - v / ymax) * (H - T - B);
  const birim = TIP_META[tip].birim;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Noktanın tüm turlardaki trendi, uyarı ve aksiyon limitleriyle">
      <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} stroke="var(--border)" strokeWidth="1.2" />
      <text x={L - 6} y={Y(0) + 3} textAnchor="end" fontSize="10" fill="var(--muted-foreground)">0</text>

      {[
        { v: uyari, renk: SEVIYE_RENK[1], et: "Uyarı" },
        { v: aksiyon, renk: SEVIYE_RENK[2], et: "Aksiyon" },
      ].map((c) => (
        <g key={c.et}>
          <line x1={L} x2={W - R + 6} y1={Y(c.v)} y2={Y(c.v)} stroke={c.renk} strokeWidth="1.2" strokeDasharray="5 4" />
          <text x={W - R + 10} y={Y(c.v) + 3} fontSize="10" fill={c.renk} fontWeight={600}>
            {c.et} {c.v}
          </text>
        </g>
      ))}

      <polyline points={degerler.map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke="var(--foreground)" strokeWidth="1.8" opacity="0.65" />

      {degerler.map((v, i) => {
        const sel = i === seciliTur;
        return (
          <g key={i} style={{ cursor: onSelect ? "pointer" : "default" }} onClick={() => onSelect?.(i)} role={onSelect ? "button" : undefined} aria-label={`${i + 1}. tur: ${v} ${birim}`}>
            {sel && <circle cx={X(i)} cy={Y(v)} r="8.5" fill="none" stroke="var(--foreground)" strokeWidth="1.4" />}
            <circle cx={X(i)} cy={Y(v)} r={sel ? 5.5 : 4.5} fill={SEVIYE_RENK[seviyeler[i]]}>
              <title>{`${i + 1}. tur: ${v} ${birim}`}</title>
            </circle>
            {sel && (
              <text x={X(i)} y={Math.max(12, Y(v) - 14)} textAnchor="middle" fontSize="11" fontWeight={700} fill="var(--foreground)">
                {v}
              </text>
            )}
            <text x={X(i)} y={H - 7} textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
