"use client";

import * as React from "react";
import { FileText, ImageIcon, FlaskConical } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import type { UrunDetay } from "@/lib/repositories/urun";
import { PdfViewerModal } from "@/components/pdf-viewer-modal";

type TabKey = "kabul" | "testler" | "raporlar";

export function UrunDetayTabs({ urun }: { urun: UrunDetay }) {
  const [tab, setTab] = React.useState<TabKey>("kabul");

  const TABS: { key: TabKey; label: string; count?: number }[] = [
    { key: "kabul", label: "Numune Kabul" },
    { key: "testler", label: "Testler & Termin", count: urun.testler.length },
    { key: "raporlar", label: "Raporlar", count: urun.raporlar.length },
  ];

  return (
    <div>
      {/* Kesik köşeli tablar — referans tasarım motifi */}
      <div className="flex flex-wrap items-end gap-1.5 border-b border-border">
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "-mb-px px-4 py-2.5 font-mono text-[12px] uppercase tracking-[0.1em] transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {t.label}
              {t.count != null && (
                <span
                  className={cn(
                    "ml-2 tabular-nums",
                    active ? "opacity-80" : "opacity-60"
                  )}
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-6">
        {tab === "kabul" && <KabulPaneli urun={urun} />}
        {tab === "testler" && <TestlerPaneli urun={urun} />}
        {tab === "raporlar" && <RaporlarPaneli urun={urun} />}
      </div>
    </div>
  );
}

/* ---------------- Numune Kabul ---------------- */
function KabulPaneli({ urun }: { urun: UrunDetay }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      {/* Ürün fotoğraf(lar)ı — birden fazla görsel olabilir, hepsi gösterilir */}
      <div>
        {urun.fotoSayisi > 0 ? (
          <div
            className={cn(
              "grid gap-2",
              urun.fotoSayisi > 1 ? "grid-cols-2" : "grid-cols-1"
            )}
          >
            {Array.from({ length: urun.fotoSayisi }).map((_, k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={k}
                src={`/api/numune-foto/${urun.nID}?i=${k}`}
                alt={`${urun.UrunAdi ?? "Ürün"} — görsel ${k + 1}`}
                className="w-full border border-border bg-muted/30 object-contain"
              />
            ))}
          </div>
        ) : (
          <div className="flex aspect-square flex-col items-center justify-center gap-2 border border-border bg-muted/30 text-muted-foreground">
            <ImageIcon className="size-8 opacity-40" />
            <span className="text-xs">Fotoğraf yok</span>
          </div>
        )}
      </div>

      {/* Kabul detayları */}
      <div className="uq-card">
        <div className="uq-card__header">
          <div className="uq-card__title">Numune Kabul Detayları</div>
          <StatusBadge value={urun.Yayinlandi ? "Yayınlandı" : "Devam"} />
        </div>
        <div className="uq-card__body grid gap-x-8 gap-y-4 sm:grid-cols-2">
          <Field label="Evrak No" value={urun.EvrakNo} mono />
          <Field label="Kabul Tarihi" value={formatDate(urun.Kabul)} />
          <Field label="Ürün Adı" value={urun.UrunAdi} />
          {urun.UrunAdiEn && <Field label="Ürün Adı (EN)" value={urun.UrunAdiEn} />}
          <Field label="Tür" value={urun.Tur} />
          <Field label="Firma" value={urun.Firma} />
          <Field label="Barkod" value={urun.Barkod} mono />

          {urun.numune && (
            <>
              <Field label="Seri No" value={urun.numune.SeriNo} mono />
              <Field label="Üretim Tarihi" value={urun.numune.UretimTarihi} />
              <Field label="SKT" value={urun.numune.SKT} />
              <Field
                label="Miktar"
                value={
                  [urun.numune.Miktar, urun.numune.Birim]
                    .filter(Boolean)
                    .join(" ") || null
                }
              />
            </>
          )}

          {urun.kabul?.Notlar && (
            <div className="sm:col-span-2">
              <Field label="Kabul Notu" value={urun.kabul.Notlar} multiline />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Testler & Termin ---------------- */
function TestlerPaneli({ urun }: { urun: UrunDetay }) {
  // Mount anında sabitlenir — render sırasında Date.now() çağırmamak için.
  const [now] = React.useState(() => Date.now());
  if (urun.testler.length === 0) {
    return (
      <EmptyBox
        icon={<FlaskConical className="size-7 opacity-40" />}
        text="Bu ürüne atanmış test bulunmuyor."
      />
    );
  }
  return (
    <div className="overflow-x-auto border border-border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted/30 text-muted-foreground border-b font-mono">
          <tr className="text-left">
            <th className="px-4 py-2.5 font-medium text-xs uppercase tracking-wide">#</th>
            <th className="px-4 py-2.5 font-medium text-xs uppercase tracking-wide">Test</th>
            <th className="px-4 py-2.5 font-medium text-xs uppercase tracking-wide">Metot</th>
            <th className="px-4 py-2.5 font-medium text-xs uppercase tracking-wide">Termin</th>
            <th className="px-4 py-2.5 font-medium text-xs uppercase tracking-wide">Durum</th>
          </tr>
        </thead>
        <tbody>
          {urun.testler.map((t, idx) => {
            const termin = t.Termin ? new Date(t.Termin).getTime() : null;
            const bitti = !!t.SonucTarihi;
            const overdue = !bitti && termin != null && termin < now;
            const soon =
              !bitti &&
              !overdue &&
              termin != null &&
              termin - now < 1000 * 60 * 60 * 24 * 3;
            return (
              <tr key={t.x1} className="border-b last:border-b-0">
                <td className="px-4 py-2.5 text-muted-foreground tabular-nums">
                  {idx + 1}
                </td>
                <td className="px-4 py-2.5 font-medium">{t.Test ?? "—"}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{t.Method ?? "—"}</td>
                <td className="px-4 py-2.5 whitespace-nowrap">
                  <span
                    className={cn(
                      overdue && "font-medium text-red-600 dark:text-red-400",
                      soon && "font-medium text-amber-600 dark:text-amber-400"
                    )}
                  >
                    {formatDate(t.Termin)}
                  </span>
                </td>
                <td className="px-4 py-2.5">
                  <StatusBadge value={bitti ? "Tamamlandı" : (t.Durum ?? "Devam")} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Raporlar ---------------- */
function RaporlarPaneli({ urun }: { urun: UrunDetay }) {
  const [pdfViewer, setPdfViewer] = React.useState<{ src: string; title: string } | null>(null);
  if (urun.raporlar.length === 0) {
    return (
      <EmptyBox
        icon={<FileText className="size-7 opacity-40" />}
        text="Bu ürüne ait yayınlanmış rapor bulunmuyor."
      />
    );
  }
  return (
    <>
    <ul className="grid gap-3 sm:grid-cols-2">
      {urun.raporlar.map((r) => (
        <li key={r.belgeId}>
          <button
            type="button"
            onClick={() => setPdfViewer({
              src: `/api/belge/${r.belgeId}`,
              title: [r.RaporKodu ?? "Rapor", urun.UrunAdi].filter(Boolean).join(" - "),
            })}
            className="flex w-full items-center gap-3 border border-border bg-card px-4 py-3 text-left transition-colors hover:bg-accent/40"
          >
            <FileText className="size-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <div className="font-mono text-sm font-medium break-words">
                {[r.RaporKodu ?? "Rapor", urun.UrunAdi].filter(Boolean).join(" - ")}
              </div>
              <div className="text-xs text-muted-foreground">
                {[r.RaporFormati, formatDate(r.YayinTarihi)]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            </div>
          </button>
        </li>
      ))}
    </ul>
    {pdfViewer && (
      <PdfViewerModal
        src={pdfViewer.src}
        title={pdfViewer.title}
        onClose={() => setPdfViewer(null)}
      />
    )}
    </>
  );
}

/* ---------------- Yardımcılar ---------------- */
function Field({
  label,
  value,
  mono,
  multiline,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  multiline?: boolean;
}) {
  const empty = value == null || value === "";
  return (
    <div className="min-w-0">
      <div className="uq-eyebrow text-[10px]">{label}</div>
      <div
        className={cn(
          "mt-1 text-sm",
          mono && "font-mono",
          multiline ? "whitespace-pre-wrap" : "truncate",
          empty && "text-muted-foreground"
        )}
      >
        {empty ? "—" : value}
      </div>
    </div>
  );
}

function EmptyBox({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-border bg-muted/20 py-16 text-center text-muted-foreground">
      {icon}
      <span className="text-sm">{text}</span>
    </div>
  );
}
