/** Tesis hijyen skoru — tur bazında çizgi grafik (ÖNİZLEME). */
import * as React from "react";

export function SkorGrafik({
  seri,
  seciliTur,
  onSelect,
}: {
  seri: number[];
  seciliTur: number;
  onSelect?: (i: number) => void;
}) {
  const n = seri.length;
  const W = 460;
  const H = 220;
  const L = 34;
  const R = 20;
  const T = 24;
  const B = 30;
  const X = (i: number) => (n <= 1 ? L : L + (i * (W - L - R)) / (n - 1));
  const Y = (v: number) => T + (1 - (v - 40) / 60) * (H - T - B);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto"
      role="img"
      aria-label={`Tesis hijyen skoru, turlara göre: ${seri.join(", ")}`}
    >
      {[40, 60, 80, 100].map((t) => (
        <g key={t}>
          <line
            x1={L}
            x2={W - R}
            y1={Y(t)}
            y2={Y(t)}
            stroke="var(--border)"
            strokeWidth={t === 40 ? 1.2 : 0.8}
            strokeDasharray={t === 40 ? "" : "3 3"}
          />
          <text x={L - 8} y={Y(t) + 3} textAnchor="end" fontSize="10" fill="var(--muted-foreground)">
            {t}
          </text>
        </g>
      ))}
      <polyline
        points={seri.map((v, i) => `${X(i)},${Y(v)}`).join(" ")}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="2"
      />
      {seri.map((v, i) => {
        const sel = i === seciliTur;
        return (
          <g
            key={i}
            style={{ cursor: onSelect ? "pointer" : "default" }}
            onClick={() => onSelect?.(i)}
            role={onSelect ? "button" : undefined}
            aria-label={`${i + 1}. tur skoru ${v}`}
          >
            {sel && <circle cx={X(i)} cy={Y(v)} r="8" fill="none" stroke="var(--primary)" strokeWidth="1.5" />}
            <circle cx={X(i)} cy={Y(v)} r={sel ? 5 : 4} fill="var(--primary)">
              <title>{`${i + 1}. tur · tesis hijyen skoru ${v}`}</title>
            </circle>
            <text x={X(i)} y={Y(v) - 12} textAnchor="middle" fontSize="11" fontWeight={sel ? 700 : 500} fill="var(--foreground)">
              {v}
            </text>
            <text x={X(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">
              {i + 1}. tur
            </text>
          </g>
        );
      })}
    </svg>
  );
}
