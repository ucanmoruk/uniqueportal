"use client";

import Link from "next/link";
import { SmartTable, type SmartColumn } from "@/components/smart-table";
import { StatusBadge } from "@/components/ui/badge";
import { FirmaFilter, useFirmaFilter } from "@/components/firma-filter";
import { formatDate } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import type { TeklifListItem } from "@/lib/repositories/teklif";

export function TekliflerTable({
  rows,
  showProje = false,
}: {
  rows: TeklifListItem[];
  showProje?: boolean;
}) {
  const { firmalar, selected, setSelected, filtered } = useFirmaFilter(
    rows,
    (r) => r["Müşteri"]
  );

  const columns: SmartColumn<TeklifListItem>[] = [
    {
      key: "no",
      header: "Teklif No",
      accessor: (r) => r["Teklif No"],
      cell: (r) => <span className="font-medium">{r["Teklif No"]}</span>,
    },
    {
      key: "tarih",
      header: "Tarih",
      accessor: (r) => (r.Tarih ? new Date(r.Tarih).getTime() : 0),
      cell: (r) => (
        <span className="text-muted-foreground">{formatDate(r.Tarih)}</span>
      ),
    },
    ...(showProje
      ? ([
          {
            key: "proje",
            header: "Proje",
            accessor: (r) => r.Proje,
            cell: (r) => r.Proje ?? "—",
          },
        ] satisfies SmartColumn<TeklifListItem>[])
      : []),
    {
      key: "aciklama",
      header: "Açıklama",
      accessor: (r) => r.Aciklama,
      cell: (r) => (
        <span className="text-muted-foreground line-clamp-1 max-w-sm">
          {r.Aciklama ?? "—"}
        </span>
      ),
    },
    {
      key: "durum",
      header: "Durum",
      accessor: (r) => r.Durum,
      cell: (r) => <StatusBadge value={r.Durum} />,
      filterable: true,
    },
    {
      key: "actions",
      header: "",
      sortable: false,
      searchable: false,
      align: "right",
      cell: (r) => (
        <Link
          href={`/teklifler/${r.ID}`}
          className="inline-flex items-center text-primary hover:underline gap-1 text-sm"
        >
          Detay <ChevronRight className="size-3.5" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-3">
      <FirmaFilter firmalar={firmalar} selected={selected} onChange={setSelected} />
      <SmartTable
        rows={filtered}
        columns={columns}
        rowKey={(r, idx) => `${r.ID}-${idx}`}
        searchPlaceholder="Teklif no, proje, açıklama…"
        emptyMessage="Henüz teklif bulunmuyor."
        rowHref={(r) => `/teklifler/${r.ID}`}
      />
    </div>
  );
}
