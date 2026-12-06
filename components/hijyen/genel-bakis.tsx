/** Genel bakış — son turun özeti + skor trendi + dikkat listesi (ÖNİZLEME). */
import * as React from "react";
import { ArrowDownRight, ArrowUpRight, CalendarClock, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SEVIYE_ADI, SEVIYE_RENK, TIP_META } from "@/lib/hijyen/hesap";
import { TURLAR, YAYINLI_TUR } from "@/lib/hijyen/demo-veri";
import { acikAksiyonSayisi, dikkatNoktalari, skorSerisi, turDagilim, turSkor } from "@/lib/hijyen/durum";
import { SkorGrafik } from "./skor-grafik";
import { DagilimGrafik } from "./dagilim-grafik";
import { SeviyeRozet, TipIkon } from "./ortak";

function formatTarih(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

export function GenelBakis({
  turIndex,
  onNoktaSec,
  onTurSelect,
}: {
  turIndex: number;
  onNoktaSec: (id: number) => void;
  onTurSelect: (i: number) => void;
}) {
  const skor = turSkor(turIndex);
  const oncekiSkor = turIndex > 0 ? turSkor(turIndex - 1) : null;
  const delta = oncekiSkor == null ? null : skor - oncekiSkor;
  const d = turDagilim(turIndex);
  const toplam = d[0] + d[1] + d[2] + d[3];
  const acik = acikAksiyonSayisi(turIndex);
  const seri = skorSerisi();
  const dagilimlar = YAYINLI_TUR.map((_, i) => turDagilim(i));
  const sonraki = TURLAR.find((t) => t.durum === "Planlandı") ?? null;
  const dikkat = dikkatNoktalari(turIndex);
  const tur = YAYINLI_TUR[turIndex];

  return (
    <div className="space-y-6">
      {/* Tiles */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border bg-card p-5">
          <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Tesis hijyen skoru</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tabular-nums">{skor}</span>
            <span className="text-sm text-muted-foreground">/ 100</span>
          </div>
          {delta != null && (
            <div
              className="mt-1 inline-flex items-center gap-1 text-xs"
              style={{ color: delta > 0 ? SEVIYE_RENK[0] : delta < 0 ? SEVIYE_RENK[2] : "var(--muted-foreground)" }}
            >
              {delta > 0 ? <ArrowUpRight className="size-3.5" /> : delta < 0 ? <ArrowDownRight className="size-3.5" /> : <Minus className="size-3.5" />}
              {delta > 0 ? `+${delta}` : delta} önceki tura göre
            </div>
          )}
        </div>

        <div className="border bg-card p-5">
          <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Uygun nokta</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tabular-nums" style={{ color: SEVIYE_RENK[0] }}>{d[0]}</span>
            <span className="text-sm text-muted-foreground">/ {toplam}</span>
          </div>
          <div className="mt-3 flex h-2 overflow-hidden" role="img" aria-label={`Dağılım: ${d.map((n, i) => `${n} ${SEVIYE_ADI[i].toLowerCase()}`).join(", ")}`}>
            {d.map((n, i) => n > 0 && <span key={i} style={{ background: SEVIYE_RENK[i], flexGrow: n }} />)}
          </div>
        </div>

        <div className="border bg-card p-5">
          <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Açık aksiyon</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tabular-nums" style={{ color: acik > 0 ? SEVIYE_RENK[2] : "var(--foreground)" }}>{acik}</span>
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">Aksiyon + kritik seviyedeki nokta</div>
        </div>

        <div className="border bg-card p-5">
          <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Sıradaki planlı tur</div>
          <div className="mt-1.5 flex items-center gap-2">
            <CalendarClock className="size-5 text-primary" />
            <span className="text-lg font-semibold">{sonraki ? formatTarih(sonraki.planlananTarih) : "—"}</span>
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            Son yayın: {formatTarih(tur.yayinTarihi)}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Tesis hijyen skoru</CardTitle>
          </CardHeader>
          <CardContent>
            <SkorGrafik seri={seri} seciliTur={turIndex} onSelect={onTurSelect} />
            <p className="text-xs text-muted-foreground mt-2">Bir tura tıklayın; tüm ekran o tura geçer. Skor bir uygunluk belgesi değil, aydan aya yönü gösteren özet göstergedir.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Noktaların seviye dağılımı</CardTitle>
          </CardHeader>
          <CardContent>
            <DagilimGrafik dagilimlar={dagilimlar} toplam={toplam} />
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
              {SEVIYE_ADI.map((ad, i) => (
                <span key={ad} className="inline-flex items-center gap-1.5">
                  <span className="inline-block size-3" style={{ background: SEVIYE_RENK[i] }} /> {ad}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Attention list */}
      <Card>
        <CardHeader>
          <CardTitle>Dikkat isteyen noktalar — {tur.ad}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {dikkat.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-muted-foreground">
              Bu turda aksiyon, kritik ya da artan eğilimdeki nokta yok.
            </p>
          ) : (
            <ul className="divide-y">
              {dikkat.map((k) => (
                <li key={k.nokta.id}>
                  <button
                    type="button"
                    onClick={() => onNoktaSec(k.nokta.id)}
                    className="w-full text-left px-6 py-3 flex items-center gap-3 hover:bg-accent/30 transition-colors"
                  >
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground w-16 shrink-0">
                      <TipIkon tip={k.nokta.tip} /> {k.nokta.kod}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium truncate">{k.nokta.ad}</span>
                      <span className="block text-xs text-muted-foreground">
                        {k.nokta.alanAd} · Zon {k.nokta.zon} · {k.deger} {TIP_META[k.nokta.tip].birim}
                        {k.hedef ? ` · ${k.hedef}` : ""}
                        {k.artan && k.seviye < 2 ? " · artan eğilim" : ""}
                      </span>
                    </span>
                    <SeviyeRozet s={k.seviye} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
