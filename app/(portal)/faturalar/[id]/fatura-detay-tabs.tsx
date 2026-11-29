"use client";

import * as React from "react";
import Link from "next/link";
import { cn, formatTL } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import type { FaturaDetay } from "@/lib/repositories/fatura";

type TabKey = "urunler" | "detay";

/** Para birimine duyarlı tutar biçimi (proforma kalemleri EUR/₺/USD olabilir). */
function formatPara(value: number, para: string | null): string {
  const raw = (para ?? "").trim().toUpperCase();
  const sym =
    raw === "" || raw === "TRY" || raw === "TL" || raw === "₺"
      ? "₺"
      : raw === "EUR"
        ? "€"
        : raw === "USD"
          ? "$"
          : (para ?? "").trim();
  const num = new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
  return `${sym} ${num}`;
}

export function FaturaDetayTabs({ fatura }: { fatura: FaturaDetay }) {
  const [tab, setTab] = React.useState<TabKey>("urunler");

  const TABS: { key: TabKey; label: string; count?: number }[] = [
    { key: "urunler", label: "Bağlı Ürünler", count: fatura.urunler.length },
    { key: "detay", label: "Fatura Detayları" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end gap-1.5 border-b border-border">
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "uq-cut-sm -mb-px px-4 py-2.5 font-mono text-[12px] uppercase tracking-[0.1em] transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {t.label}
              {t.count != null && (
                <span className={cn("ml-2 tabular-nums", active ? "opacity-80" : "opacity-60")}>
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-6">
        {tab === "urunler" ? (
          <UrunlerPaneli fatura={fatura} />
        ) : (
          <DetayPaneli fatura={fatura} />
        )}
      </div>
    </div>
  );
}

/* ---------------- Bağlı Ürünler ---------------- */
function UrunlerPaneli({ fatura }: { fatura: FaturaDetay }) {
  if (fatura.urunler.length === 0) {
    return (
      <div className="uq-cut border border-dashed border-border bg-muted/20 py-16 text-center text-sm text-muted-foreground">
        Bu faturaya bağlı ürün bulunamadı.
      </div>
    );
  }
  return (
    <div className="uq-cut overflow-x-auto border border-border bg-card">
      <table className="w-full text-sm">
        <thead className="border-b bg-muted/30 font-mono text-muted-foreground">
          <tr className="text-left">
            <Th>#</Th>
            <Th>Evrak No</Th>
            <Th>Ürün Adı</Th>
          </tr>
        </thead>
        <tbody>
          {fatura.urunler.map((u, idx) => (
            <tr key={u.nID} className="border-b last:border-b-0 hover:bg-accent/30">
              <td className="px-4 py-2.5 tabular-nums text-muted-foreground">{idx + 1}</td>
              <td className="px-4 py-2.5 font-mono font-medium">{u.EvrakNo ?? "—"}</td>
              <td className="px-4 py-2.5">
                <Link
                  href={`/urun-takibi/${u.nID}`}
                  className="font-medium text-primary hover:underline"
                >
                  {u.UrunAdi ?? "—"}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Fatura Detayları (proforma, vergiler dahil) ---------------- */
function DetayPaneli({ fatura }: { fatura: FaturaDetay }) {
  const p = fatura.proforma;
  const para = p?.ParaBirimi ?? fatura.hizmetler[0]?.ParaBirimi ?? null;

  // Proforma eşleşmesi yoksa yalnız faturanın kendi tutarlarını göster.
  if (!p && fatura.hizmetler.length === 0) {
    return (
      <div className="flex justify-end">
        <div className="uq-cut w-full max-w-xs space-y-2 border border-border bg-card p-4 text-sm">
          <TotalsRow label="Tutar" value={formatTL(Number(fatura.Tutar))} />
          <TotalsRow label="KDV" value={formatTL(Number(fatura.KDV))} />
          <div className="border-t pt-2">
            <TotalsRow label="Genel Toplam" value={formatTL(Number(fatura.Toplam))} strong />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {p && (
        <div className="flex flex-wrap items-center gap-3">
          <span className="uq-eyebrow">Proforma</span>
          <span className="font-mono text-sm font-medium">{p.ProformaNo ?? "—"}</span>
          <StatusBadge value={p.Durum} />
        </div>
      )}

      {fatura.hizmetler.length > 0 && (
        <div className="uq-cut overflow-x-auto border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/30 font-mono text-muted-foreground">
              <tr className="text-left">
                <Th>#</Th>
                <Th>Hizmet</Th>
                <Th right>Miktar</Th>
                <Th right>Birim Fiyat</Th>
                <Th right>İskonto</Th>
                <Th right>Tutar</Th>
              </tr>
            </thead>
            <tbody>
              {fatura.hizmetler.map((h, idx) => (
                <tr key={`h-${idx}`} className="border-b last:border-b-0">
                  <td className="px-4 py-2.5 tabular-nums text-muted-foreground">{idx + 1}</td>
                  <td className="px-4 py-2.5">
                    <div className="font-medium">{h.Hizmet ?? "—"}</div>
                    {h.Kod && (
                      <div className="font-mono text-xs text-muted-foreground">{h.Kod}</div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums">
                    {h.Miktar ?? "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                    {formatPara(h.BirimFiyat, h.ParaBirimi)}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                    {h.Iskonto > 0 ? formatPara(h.Iskonto, h.ParaBirimi) : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right font-medium tabular-nums">
                    {formatPara(h.Tutar, h.ParaBirimi)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Vergiler dahil toplamlar — proformadan aynen */}
      {p && (
        <div className="flex justify-end">
          <div className="uq-cut w-full max-w-xs space-y-2 border border-border bg-card p-4 text-sm">
            <TotalsRow label="Ara Toplam" value={formatPara(p.AraToplam, para)} />
            {p.IskontoTutar > 0 && (
              <TotalsRow label="İskonto" value={`- ${formatPara(p.IskontoTutar, para)}`} />
            )}
            <TotalsRow
              label={`KDV${p.KdvOran != null ? ` (%${p.KdvOran})` : ""}`}
              value={formatPara(p.KdvTutar, para)}
            />
            <div className="border-t pt-2">
              <TotalsRow label="Genel Toplam" value={formatPara(p.GenelToplam, para)} strong />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Yardımcılar ---------------- */
function Th({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return (
    <th
      className={cn(
        "px-4 py-2.5 text-xs font-medium uppercase tracking-wide",
        right && "text-right"
      )}
    >
      {children}
    </th>
  );
}

function TotalsRow({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className={cn(strong ? "font-semibold" : "text-muted-foreground")}>
        {label}
      </span>
      <span className={cn("tabular-nums", strong ? "font-semibold" : "")}>
        {value}
      </span>
    </div>
  );
}
