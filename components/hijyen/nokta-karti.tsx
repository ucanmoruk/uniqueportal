/** Nokta kartı — seçili noktanın tüm bilgisi (ÖNİZLEME). */
import * as React from "react";
import { SEVIYE_ADI, TIP_META } from "@/lib/hijyen/hesap";
import { AKSIYONLAR, DEGERLER, HEDEF, NOKTALAR, NOT, YAYINLI_TUR } from "@/lib/hijyen/demo-veri";
import { noktaArtanEgilim, noktaSeviye } from "@/lib/hijyen/durum";
import { SeviyeRozet, TipIkon, Eyebrow } from "./ortak";
import { TrendGrafik } from "./trend-grafik";
import type { Seviye } from "@/lib/hijyen/types";

export function NoktaKarti({
  noktaId,
  turIndex,
  onTurSelect,
}: {
  noktaId: number;
  turIndex: number;
  onTurSelect: (i: number) => void;
}) {
  const p = NOKTALAR.find((x) => x.id === noktaId)!;
  const meta = TIP_META[p.tip];
  const degerler = DEGERLER[noktaId].slice(0, YAYINLI_TUR.length);
  const seviyeler: Seviye[] = YAYINLI_TUR.map((_, i) => noktaSeviye(noktaId, i));
  const s = seviyeler[turIndex];
  const deger = degerler[turIndex];
  const hedef = HEDEF[noktaId]?.[turIndex] ?? null;
  const artan = noktaArtanEgilim(noktaId, turIndex);
  const not = NOT[noktaId]?.[turIndex] ?? null;
  const aksiyonlar = AKSIYONLAR.filter((a) => a.noktaId === noktaId);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono px-2 py-0.5 border bg-muted/40">
            <TipIkon tip={p.tip} /> {p.kod}
          </span>
          <span className="uq-badge uq-badge--tag-blue">Zon {p.zon}</span>
          <span className="text-xs text-muted-foreground">{meta.yontem}</span>
        </div>
        <h3 className="text-lg font-semibold leading-tight">{p.ad}</h3>
        <p className="text-sm text-muted-foreground">
          {p.alanAd} · {YAYINLI_TUR[turIndex].ad} sonucu
        </p>
      </div>

      <div className="flex items-end gap-3 border-y py-3">
        <span className="text-3xl font-semibold tabular-nums">{deger}</span>
        <span className="text-xs text-muted-foreground mb-1">{meta.birim}</span>
        <div className="ml-auto">
          <SeviyeRozet s={s} />
        </div>
      </div>

      <div className="text-xs text-muted-foreground">
        Uyarı limiti <strong className="text-foreground">{p.uyari}</strong> · Aksiyon limiti{" "}
        <strong className="text-foreground">{p.aksiyon}</strong> · {meta.birim}
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <Eyebrow>Trend — tüm turlar</Eyebrow>
          <span className="text-[11px] text-muted-foreground">Toplam aerobik mezofilik bakteri</span>
        </div>
        <TrendGrafik
          degerler={degerler}
          seviyeler={seviyeler}
          uyari={p.uyari}
          aksiyon={p.aksiyon}
          tip={p.tip}
          seciliTur={turIndex}
          onSelect={onTurSelect}
        />
      </div>

      {(hedef || artan || not) && (
        <div className="text-sm bg-muted/30 border p-3 leading-relaxed">
          {hedef && <strong className="text-foreground">Hedef mikroorganizma: {hedef}. </strong>}
          {!hedef && s === 3 && <strong className="text-foreground">Tekrarlayan aşım. </strong>}
          {!hedef && artan && <strong className="text-foreground">Artan eğilim. </strong>}
          <span className="text-muted-foreground">
            {not ??
              (s === 0
                ? "Sonuç uyarı limitinin altında. Nokta planlı izlemede."
                : s === 1
                ? "Uyarı limiti aşıldı. Bir sonraki turda eğilim izlenecek."
                : "Aksiyon limiti aşıldı. Kök neden araştırması ve doğrulama numunesi planlandı.")}
          </span>
        </div>
      )}

      <div>
        <Eyebrow>Bu noktaya bağlı aksiyonlar</Eyebrow>
        {aksiyonlar.length === 0 ? (
          <p className="text-sm text-muted-foreground mt-1.5">Bu noktada açılmış aksiyon yok.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {aksiyonlar.map((a) => (
              <li key={a.id} className="border p-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs">{a.id}</span>
                  <span
                    className={`uq-badge ${
                      a.durum === "Kapandı" ? "uq-badge--active" : "uq-badge--tag-orange"
                    }`}
                  >
                    {a.durum}
                  </span>
                </div>
                <p className="text-muted-foreground mt-1 leading-snug">{a.kokNeden}</p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  {a.tetikleyenTurNo}. turda açıldı · Öncelik: {a.oncelik}
                  {a.dogrulamaTurNo ? ` · Doğrulama ${a.dogrulamaTurNo}. tur` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
