/** Trendler — alan/tip/zon bazında özetler (ÖNİZLEME). */
import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SEVIYE_RENK, TIP_META } from "@/lib/hijyen/hesap";
import { HEDEF, NOKTALAR, YAYINLI_TUR } from "@/lib/hijyen/demo-veri";
import { noktaSeviye } from "@/lib/hijyen/durum";
import { TipIkon } from "./ortak";
import type { NumuneTipi } from "@/lib/hijyen/types";

const TIPLER: NumuneTipi[] = ["Y", "H", "P", "S"];

export function Trendler({ onNoktaSec }: { onNoktaSec: (id: number) => void }) {
  // Tip × tur aşım (seviye >= 2) sayısı
  const tipSatir = TIPLER.map((t) => {
    const nk = NOKTALAR.filter((p) => p.tip === t);
    const perTur = YAYINLI_TUR.map((_, i) => nk.filter((p) => noktaSeviye(p.id, i) >= 2).length);
    return { tip: t, adet: nk.length, perTur };
  });

  // Zon × tur aşım
  const zonSatir = ([1, 2, 3, 4] as const).map((z) => {
    const nk = NOKTALAR.filter((p) => p.zon === z);
    const perTur = YAYINLI_TUR.map((_, i) => nk.filter((p) => noktaSeviye(p.id, i) >= 2).length);
    return { zon: z, adet: nk.length, perTur };
  });

  // En çok aşım veren noktalar
  const enCok = NOKTALAR.map((p) => {
    const asim = YAYINLI_TUR.reduce((acc, _, i) => acc + (noktaSeviye(p.id, i) >= 2 ? 1 : 0), 0);
    return { nokta: p, asim };
  })
    .filter((x) => x.asim > 0)
    .sort((a, b) => b.asim - a.asim)
    .slice(0, 8);

  // Tespit edilen türler
  const turler: { nokta: (typeof NOKTALAR)[number]; turNo: number; tur: string }[] = [];
  for (const p of NOKTALAR) {
    const h = HEDEF[p.id];
    if (!h) continue;
    for (const [idx, tur] of Object.entries(h)) {
      turler.push({ nokta: p, turNo: Number(idx) + 1, tur });
    }
  }
  turler.sort((a, b) => a.turNo - b.turNo);

  const cell = "px-2 py-1.5 text-center tabular-nums text-sm";
  const headCell = "px-2 py-2 text-center font-medium text-xs uppercase tracking-wide";

  function MatrisTablo({ rows }: { rows: { etiket: React.ReactNode; adet: number; perTur: number[] }[] }) {
    return (
      <div className="overflow-x-auto border">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-muted/30 text-muted-foreground font-mono text-left">
              <th className={`${headCell} text-left px-3`}>Grup</th>
              <th className={headCell}>Nokta</th>
              {YAYINLI_TUR.map((t) => (
                <th key={t.no} className={headCell}>{t.no}. tur</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx} className="border-t">
                <th scope="row" className="px-3 py-1.5 text-left font-normal text-sm">{r.etiket}</th>
                <td className={`${cell} text-muted-foreground`}>{r.adet}</td>
                {r.perTur.map((n, i) => (
                  <td key={i} className={cell} style={{ color: n > 0 ? SEVIYE_RENK[2] : "var(--muted-foreground)", fontWeight: n > 0 ? 600 : 400 }}>
                    {n}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Özetler yalnız yayınlanmış turları kapsar. Hücreler o turda <strong className="text-foreground">aşım</strong> (aksiyon + kritik seviye) sayısını gösterir.
      </p>

      <Card>
        <CardHeader><CardTitle>Numune tipine göre aşım</CardTitle></CardHeader>
        <CardContent>
          <MatrisTablo
            rows={tipSatir.map((r) => ({
              etiket: (
                <span className="inline-flex items-center gap-1.5"><TipIkon tip={r.tip} /> {TIP_META[r.tip].ad}</span>
              ),
              adet: r.adet,
              perTur: r.perTur,
            }))}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Zona göre aşım</CardTitle></CardHeader>
        <CardContent>
          <MatrisTablo rows={zonSatir.map((r) => ({ etiket: `Zon ${r.zon}`, adet: r.adet, perTur: r.perTur }))} />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>En çok aşım veren noktalar</CardTitle></CardHeader>
          <CardContent className="p-0">
            {enCok.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-muted-foreground">Aşım kaydı yok.</p>
            ) : (
              <ul className="divide-y">
                {enCok.map((x) => (
                  <li key={x.nokta.id}>
                    <button onClick={() => onNoktaSec(x.nokta.id)} className="w-full text-left px-6 py-2.5 flex items-center gap-3 hover:bg-accent/30">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground w-16 shrink-0"><TipIkon tip={x.nokta.tip} /> {x.nokta.kod}</span>
                      <span className="flex-1 min-w-0 text-sm truncate">{x.nokta.ad}</span>
                      <span className="text-sm font-semibold tabular-nums" style={{ color: SEVIYE_RENK[2] }}>{x.asim}</span>
                      <span className="text-xs text-muted-foreground">tur</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Tespit edilen hedef mikroorganizmalar</CardTitle></CardHeader>
          <CardContent className="p-0">
            {turler.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-muted-foreground">Hedef mikroorganizma tespit edilmedi.</p>
            ) : (
              <ul className="divide-y">
                {turler.map((x, idx) => (
                  <li key={idx}>
                    <button onClick={() => onNoktaSec(x.nokta.id)} className="w-full text-left px-6 py-2.5 flex items-center gap-3 hover:bg-accent/30">
                      <span className="w-16 shrink-0 text-xs text-muted-foreground font-mono">{x.turNo}. tur</span>
                      <span className="flex-1 min-w-0 text-sm italic truncate">{x.tur}</span>
                      <span className="text-xs text-muted-foreground truncate max-w-[45%]">{x.nokta.ad}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
