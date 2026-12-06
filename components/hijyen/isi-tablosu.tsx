"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { SEVIYE_ADI, SEVIYE_RENK, SEVIYE_RENK_YUMUSAK, TIP_META } from "@/lib/hijyen/hesap";
import { DEGERLER, HEDEF, NOKTALAR, YAYINLI_TUR } from "@/lib/hijyen/demo-veri";
import { noktaSeviye } from "@/lib/hijyen/durum";
import { TipIkon } from "./ortak";
import type { NumuneTipi, Zon } from "@/lib/hijyen/types";

type TipF = "all" | NumuneTipi;
type ZonF = "all" | Zon;
type SevF = "all" | 0 | 1 | 2 | 3;

export function IsiTablosu({ onNoktaSec }: { onNoktaSec?: (id: number) => void }) {
  const [tip, setTip] = React.useState<TipF>("all");
  const [zon, setZon] = React.useState<ZonF>("all");
  const [sev, setSev] = React.useState<SevF>("all");

  const satirlar = React.useMemo(() => {
    return NOKTALAR.filter((p) => tip === "all" || p.tip === tip)
      .filter((p) => zon === "all" || p.zon === zon)
      .filter((p) =>
        sev === "all" ? true : YAYINLI_TUR.some((_, i) => noktaSeviye(p.id, i) === sev)
      )
      .sort((a, b) => a.zon - b.zon || a.id - b.id);
  }, [tip, zon, sev]);

  function csvIndir() {
    const baslik = ["Kod", "Nokta", "Tip", "Zon", "Alan", ...YAYINLI_TUR.map((t) => t.ad)];
    const satir = (p: (typeof NOKTALAR)[number]) => [
      p.kod,
      p.ad,
      TIP_META[p.tip].ad,
      `Zon ${p.zon}`,
      p.alanAd,
      ...YAYINLI_TUR.map((_, i) => `${DEGERLER[p.id][i]} (${SEVIYE_ADI[noktaSeviye(p.id, i)]})`),
    ];
    const rows = [baslik, ...satirlar.map(satir)];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";"))
      .join("\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hijyen-isi-tablosu.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const selectCls =
    "h-8 border bg-[var(--uq-input-bg)] px-2 text-sm text-[var(--uq-input-text)]";

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Numune tipi
          <select className={selectCls} value={tip} onChange={(e) => setTip(e.target.value as TipF)}>
            <option value="all">Tümü</option>
            <option value="Y">Yüzey</option>
            <option value="H">Hava</option>
            <option value="P">Personel</option>
            <option value="S">Su</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Zon
          <select className={selectCls} value={String(zon)} onChange={(e) => setZon(e.target.value === "all" ? "all" : (Number(e.target.value) as Zon))}>
            <option value="all">Tümü</option>
            <option value="1">Zon 1</option>
            <option value="2">Zon 2</option>
            <option value="3">Zon 3</option>
            <option value="4">Zon 4</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Seviye (herhangi bir tur)
          <select className={selectCls} value={String(sev)} onChange={(e) => setSev(e.target.value === "all" ? "all" : (Number(e.target.value) as SevF))}>
            <option value="all">Tümü</option>
            <option value="0">Uygun</option>
            <option value="1">Uyarı</option>
            <option value="2">Aksiyon</option>
            <option value="3">Kritik</option>
          </select>
        </label>
        <button
          type="button"
          onClick={csvIndir}
          className="uq-button uq-button--secondary uq-button--size-sm ml-auto"
        >
          <Download className="size-4" /> CSV indir
        </button>
      </div>

      <div className="overflow-x-auto border">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-muted/30 text-muted-foreground font-mono text-left">
              <th scope="col" className="px-3 py-2 font-medium text-xs uppercase tracking-wide sticky left-0 bg-muted/30 min-w-[180px]">
                Nokta
              </th>
              <th scope="col" className="px-2 py-2 font-medium text-xs uppercase tracking-wide">Tip</th>
              <th scope="col" className="px-2 py-2 font-medium text-xs uppercase tracking-wide">Zon</th>
              {YAYINLI_TUR.map((t) => (
                <th key={t.no} scope="col" className="px-2 py-2 font-medium text-xs uppercase tracking-wide text-center">
                  {t.no}. tur
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {satirlar.length === 0 ? (
              <tr>
                <td colSpan={3 + YAYINLI_TUR.length} className="px-3 py-12 text-center text-muted-foreground">
                  Seçilen filtrelere uygun nokta bulunamadı.
                </td>
              </tr>
            ) : (
              satirlar.map((p) => (
                <tr key={p.id} className="border-t hover:bg-accent/30">
                  <th scope="row" className="px-3 py-2 text-left font-normal sticky left-0 bg-card">
                    <button
                      type="button"
                      onClick={() => onNoktaSec?.(p.id)}
                      className="text-left hover:text-primary transition-colors"
                    >
                      <span className="font-mono text-xs text-muted-foreground">{p.kod}</span>
                      <span className="block leading-tight">{p.ad}</span>
                    </button>
                  </th>
                  <td className="px-2 py-2">
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <TipIkon tip={p.tip} /> {TIP_META[p.tip].ad}
                    </span>
                  </td>
                  <td className="px-2 py-2 text-xs text-muted-foreground">Zon {p.zon}</td>
                  {YAYINLI_TUR.map((_, i) => {
                    const s = noktaSeviye(p.id, i);
                    const v = DEGERLER[p.id][i];
                    const hedef = HEDEF[p.id]?.[i];
                    return (
                      <td
                        key={i}
                        className="px-2 py-2 text-center tabular-nums relative"
                        style={{ background: SEVIYE_RENK_YUMUSAK[s], color: s === 0 ? "var(--foreground)" : SEVIYE_RENK[s] }}
                        title={`${i + 1}. tur · ${v} ${TIP_META[p.tip].birim} · ${SEVIYE_ADI[s]}${hedef ? ` · ${hedef}` : ""}`}
                      >
                        <span className="font-medium">{v}</span>
                        {s > 0 && (
                          <span aria-hidden className="inline-flex gap-px ml-1 align-middle">
                            {Array.from({ length: s }).map((_, k) => (
                              <span key={k} className="inline-block w-[3px] h-2.5" style={{ background: SEVIYE_RENK[s] }} />
                            ))}
                          </span>
                        )}
                        <span className="sr-only"> {SEVIYE_ADI[s].toLowerCase()}</span>
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        {satirlar.length} nokta · her hücre o turun sayımı; renk ve sağdaki işaret seviyeyi gösterir. Noktaya tıklayınca harita kartı açılır.
      </p>
    </div>
  );
}
