/** Hijyen Haritası — paylaşılan küçük bileşenler (ÖNİZLEME). */
import * as React from "react";
import { SEVIYE_ADI, SEVIYE_RENK, SEVIYE_RENK_YUMUSAK, TIP_META } from "@/lib/hijyen/hesap";
import type { NumuneTipi, Seviye } from "@/lib/hijyen/types";

/** Seviye rozeti — renk + ZORUNLU etiket (renk körlüğü / yazıcı için). */
export function SeviyeRozet({
  s,
  className = "",
}: {
  s: Seviye;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium ${className}`}
      style={{ background: SEVIYE_RENK_YUMUSAK[s], color: SEVIYE_RENK[s] }}
    >
      <span
        aria-hidden
        className="inline-block size-2 rounded-full"
        style={{ background: SEVIYE_RENK[s] }}
      />
      {SEVIYE_ADI[s]}
    </span>
  );
}

/** Numune tipini KODLAYAN şekil — renge bağlı değil. */
export function TipIkon({
  tip,
  size = 14,
  fill = "currentColor",
}: {
  tip: NumuneTipi;
  size?: number;
  fill?: string;
}) {
  const c = size / 2;
  const r = c - 1.5;
  let shape: React.ReactNode;
  if (tip === "H") shape = <rect x={c - r} y={c - r} width={r * 2} height={r * 2} fill={fill} />;
  else if (tip === "P")
    shape = <polygon points={`${c},${c - r} ${c + r},${c} ${c},${c + r} ${c - r},${c}`} fill={fill} />;
  else if (tip === "S")
    shape = <polygon points={`${c},${c - r} ${c + r},${c + r} ${c - r},${c + r}`} fill={fill} />;
  else shape = <circle cx={c} cy={c} r={r} fill={fill} />;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden focusable="false">
      {shape}
    </svg>
  );
}

/** Harita ve tablo açıklaması: seviye + şekil lejantı. */
export function Lejant() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
      <div className="flex flex-wrap items-center gap-3">
        {SEVIYE_ADI.map((ad, i) => (
          <span key={ad} className="inline-flex items-center gap-1.5">
            <span className="inline-block size-3" style={{ background: SEVIYE_RENK[i] }} aria-hidden />
            {ad}
          </span>
        ))}
      </div>
      <span className="text-border">|</span>
      <div className="flex flex-wrap items-center gap-3">
        {(["Y", "H", "P", "S"] as NumuneTipi[]).map((t) => (
          <span key={t} className="inline-flex items-center gap-1.5">
            <TipIkon tip={t} />
            {TIP_META[t].ad}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Kart içi küçük bölüm başlığı. */
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground font-mono">
      {children}
    </div>
  );
}
