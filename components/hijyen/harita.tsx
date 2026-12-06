"use client";

import * as React from "react";
import { SEVIYE_ADI, SEVIYE_RENK, TIP_META } from "@/lib/hijyen/hesap";
import { ALANLAR, DEGERLER, NOKTALAR } from "@/lib/hijyen/demo-veri";
import { noktaSeviye } from "@/lib/hijyen/durum";
import type { NumuneTipi, Zon } from "@/lib/hijyen/types";

function Sekil({ tip, r }: { tip: NumuneTipi; r: number }) {
  if (tip === "H") return <rect x={-r} y={-r} width={r * 2} height={r * 2} />;
  if (tip === "P") return <polygon points={`0,${-r - 1} ${r + 1},0 0,${r + 1} ${-r - 1},0`} />;
  if (tip === "S") return <polygon points={`0,${-r - 1} ${r + 1},${r} ${-r - 1},${r}`} />;
  return <circle r={r} />;
}

export function Harita({
  turIndex,
  tipFiltre,
  zonFiltre,
  seciliNoktaId,
  onSelect,
}: {
  turIndex: number;
  tipFiltre: "all" | NumuneTipi;
  zonFiltre: "all" | Zon;
  seciliNoktaId: number;
  onSelect: (id: number) => void;
}) {
  return (
    <div className="w-full overflow-hidden bg-muted/20 border">
      <svg viewBox="0 0 960 600" className="w-full h-auto" role="group" aria-label="Tesis kat planı — numune noktaları">
        {/* Odalar */}
        {ALANLAR.map((a) => (
          <g key={a.id}>
            <rect x={a.x} y={a.y} width={a.w} height={a.h} fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
            <text x={a.x + 10} y={a.y + 20} fontSize="13" fill="var(--muted-foreground)" className="font-mono">
              {a.ad}
            </text>
          </g>
        ))}

        {/* Noktalar */}
        {NOKTALAR.map((p) => {
          const s = noktaSeviye(p.id, turIndex);
          const gizli = (tipFiltre !== "all" && tipFiltre !== p.tip) || (zonFiltre !== "all" && zonFiltre !== p.zon);
          const sec = p.id === seciliNoktaId;
          const deger = DEGERLER[p.id][turIndex];
          return (
            <g
              key={p.id}
              transform={`translate(${p.x} ${p.y})`}
              opacity={gizli ? 0.14 : 1}
              style={{ cursor: gizli ? "default" : "pointer", transition: "opacity .2s" }}
              onClick={() => !gizli && onSelect(p.id)}
              tabIndex={gizli ? -1 : 0}
              role="button"
              aria-label={`${p.kod} ${p.ad}: ${deger} ${TIP_META[p.tip].birim}, ${SEVIYE_ADI[s]}`}
              onKeyDown={(e) => {
                if (!gizli && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onSelect(p.id);
                }
              }}
            >
              {/* Dokunma alanı */}
              <circle r={22} fill="transparent" />
              {sec && !gizli && <circle r={20} fill="none" stroke="var(--primary)" strokeWidth="2.5" />}
              <g fill={SEVIYE_RENK[s]} stroke="var(--card)" strokeWidth="2.5">
                <Sekil tip={p.tip} r={13} />
              </g>
              <text textAnchor="middle" dy="4" fontSize="11" fontWeight={700} fill="#fff" style={{ pointerEvents: "none" }}>
                {p.id}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
