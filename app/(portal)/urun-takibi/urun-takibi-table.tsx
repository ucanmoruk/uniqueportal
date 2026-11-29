"use client";

import { SmartTable, type SmartColumn } from "@/components/smart-table";
import { StatusBadge } from "@/components/ui/badge";
import { FirmaFilter, useFirmaFilter } from "@/components/firma-filter";
import { formatDate } from "@/lib/utils";
import type { UrunListItem } from "@/lib/repositories/urun";

type Row = UrunListItem & { _sira: number };

/**
 * Rapor No gösterimi:
 *  - Rapor yayınlandıysa → dış rapor kodu (yoksa iç rapor no referansı).
 *  - Yayınlanmadıysa → iç rapor no GİZLENİR, "—" gösterilir.
 */
function raporNoGoster(r: UrunListItem): string {
  if (!r.Yayinlandi) return "—";
  return r.RaporKodu ?? (r.IcRaporNo != null ? `#${r.IcRaporNo}` : "—");
}

export function UrunTakibiTable({ rows }: { rows: UrunListItem[] }) {
  const { firmalar, selected, setSelected, filtered } = useFirmaFilter(
    rows,
    (r) => r.Firma
  );

  // Sıra numarası — görüntülenen (filtrelenmiş) set üzerinden, en güncel = 1.
  const data: Row[] = filtered.map((r, i) => ({ ...r, _sira: i + 1 }));

  const columns: SmartColumn<Row>[] = [
    {
      key: "sira",
      header: "#",
      accessor: (r) => r._sira,
      searchable: false,
      className: "w-12",
      cell: (r) => <span className="text-muted-foreground tabular-nums">{r._sira}</span>,
    },
    {
      key: "evrak",
      header: "Evrak No",
      accessor: (r) => r.EvrakNo ?? 0,
      cell: (r) => <span className="font-mono font-medium">{r.EvrakNo ?? "—"}</span>,
    },
    {
      key: "rapor",
      header: "Rapor No",
      accessor: (r) => (r.Yayinlandi ? (r.RaporKodu ?? String(r.IcRaporNo ?? "")) : ""),
      cell: (r) => {
        const v = raporNoGoster(r);
        return v === "—" ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <span className="font-mono">{v}</span>
        );
      },
    },
    {
      key: "kabul",
      header: "Kabul Tarihi",
      accessor: (r) => (r.Kabul ? new Date(r.Kabul).getTime() : 0),
      cell: (r) => (
        <span className="text-muted-foreground whitespace-nowrap">
          {formatDate(r.Kabul)}
        </span>
      ),
    },
    {
      key: "urun",
      header: "Ürün Adı",
      accessor: (r) => r.UrunAdi,
      className: "min-w-[18rem]",
      cell: (r) => (
        <span className="block whitespace-normal break-words font-medium leading-snug text-primary hover:underline">
          {r.UrunAdi ?? "—"}
        </span>
      ),
    },
    {
      key: "durum",
      header: "Ürün Durumu",
      accessor: (r) => r.Durum,
      cell: (r) => <StatusBadge value={r.Durum} />,
      filterable: true,
    },
  ];

  return (
    <div className="space-y-3">
      <FirmaFilter firmalar={firmalar} selected={selected} onChange={setSelected} />
      <SmartTable
        rows={data}
        columns={columns}
        rowKey={(r) => r.nID}
        rowHref={(r) => `/urun-takibi/${r.nID}`}
        searchPlaceholder="Evrak/rapor no, ürün…"
        pageSize={50}
        emptyMessage="Henüz ürün kaydı bulunmuyor."
      />
    </div>
  );
}
