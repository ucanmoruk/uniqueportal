"use client";

import * as React from "react";
import { ChevronDown, Paperclip } from "lucide-react";
import { AKSIYONLAR, NOKTALAR } from "@/lib/hijyen/demo-veri";
import { TipIkon } from "./ortak";
import type { AksiyonDurum } from "@/lib/hijyen/types";

const ONCELIK_TON: Record<string, string> = {
  Acil: "uq-badge--tag-red",
  Yüksek: "uq-badge--tag-orange",
  Orta: "uq-badge--tag-blue",
  Rutin: "uq-badge--active",
};

function nokta(id: number) {
  return NOKTALAR.find((n) => n.id === id)!;
}

function tarih(iso: string | null) {
  return iso ? new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) : "—";
}

export function Aksiyonlar({ onNoktaSec }: { onNoktaSec: (id: number) => void }) {
  const [filtre, setFiltre] = React.useState<"all" | "acik" | "kapali">("all");
  const [acikId, setAcikId] = React.useState<string | null>(null);

  const liste = AKSIYONLAR.filter((a) =>
    filtre === "all" ? true : filtre === "kapali" ? a.durum === "Kapandı" : a.durum !== "Kapandı"
  );

  const sekme = (v: typeof filtre, etiket: string) => (
    <button
      type="button"
      onClick={() => setFiltre(v)}
      className={`px-3 py-1.5 text-sm border -ml-px first:ml-0 transition-colors ${
        filtre === v ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground hover:text-foreground"
      }`}
    >
      {etiket}
    </button>
  );

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div className="flex">
          {sekme("all", "Tümü")}
          {sekme("acik", "Açık")}
          {sekme("kapali", "Kapanmış")}
        </div>
        <p className="text-xs text-muted-foreground">
          Müşteri kök neden ve yapılan işlemi yazar, dosya ekler; laboratuvar doğrulama numunesini bağlar ve kaydı kapatır.
        </p>
      </div>

      <div className="border divide-y">
        {liste.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">Bu filtrede aksiyon yok.</p>
        ) : (
          liste.map((a) => {
            const p = nokta(a.noktaId);
            const acik = acikId === a.id;
            return (
              <div key={a.id}>
                <button
                  type="button"
                  onClick={() => setAcikId(acik ? null : a.id)}
                  className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-accent/30 transition-colors"
                  aria-expanded={acik}
                >
                  <span className="font-mono text-xs text-muted-foreground w-24 shrink-0">{a.id}</span>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-1.5 text-sm font-medium">
                      <TipIkon tip={p.tip} /> <span className="truncate">{p.ad}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {p.kod} · Zon {p.zon} · {a.tetikleyenTurNo}. turda açıldı
                    </span>
                  </span>
                  <span className={`uq-badge ${ONCELIK_TON[a.oncelik]} hidden sm:inline-flex`}>{a.oncelik}</span>
                  <span className={`uq-badge ${a.durum === "Kapandı" ? "uq-badge--active" : "uq-badge--tag-orange"}`}>{a.durum}</span>
                  <ChevronDown className={`size-4 text-muted-foreground transition-transform ${acik ? "rotate-180" : ""}`} />
                </button>

                {acik && (
                  <div className="px-4 pb-4 pt-1 bg-muted/20 text-sm space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Alan baslik="Kök neden" metin={a.kokNeden} />
                      <Alan baslik="Yapılan işlem" metin={a.yapilanIslem} />
                      <Alan baslik="Sorumlu" metin={a.sorumlu} />
                      <Alan
                        baslik="Doğrulama / kapanış"
                        metin={
                          a.durum === "Kapandı"
                            ? `${a.dogrulamaTurNo}. tur doğrulama numunesiyle ${tarih(a.kapanisTarihi)} kapandı`
                            : `Hedef tarih ${tarih(a.hedefTarih)} · doğrulama bekleniyor`
                        }
                      />
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground font-mono mb-1.5">Durum geçmişi</div>
                      <ol className="space-y-2 border-l-2 border-border pl-3">
                        {a.olaylar.map((o, i) => (
                          <li key={i} className="text-sm">
                            <span className="text-xs text-muted-foreground font-mono">
                              {tarih(o.zaman)} · {o.kim === "laboratuvar" ? "Laboratuvar" : "Müşteri"}
                            </span>
                            <p className="leading-snug">{o.metin}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div className="flex items-center gap-3 pt-1">
                      <button type="button" onClick={() => onNoktaSec(a.noktaId)} className="text-primary hover:underline text-sm">
                        Haritada noktayı gör →
                      </button>
                      <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                        <Paperclip className="size-3" /> Dosya ekle (önizlemede pasif)
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function Alan({ baslik, metin }: { baslik: string; metin: string | null }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground font-mono mb-0.5">{baslik}</div>
      <p className="leading-snug">{metin ?? "—"}</p>
    </div>
  );
}

export type { AksiyonDurum };
