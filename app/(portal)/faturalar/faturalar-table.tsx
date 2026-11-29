"use client";

import Link from "next/link";
import { SmartTable, type SmartColumn } from "@/components/smart-table";
import { StatusBadge } from "@/components/ui/badge";
import { FirmaFilter, useFirmaFilter } from "@/components/firma-filter";
import { formatDate, formatTL } from "@/lib/utils";
import { MailNotifyButton } from "@/components/mail-notify-button";
import type { FaturaListItem } from "@/lib/repositories/fatura";

export function FaturalarTable({
  rows,
  showProje = false,
  isAdmin = false,
}: {
  rows: FaturaListItem[];
  showProje?: boolean;
  isAdmin?: boolean;
}) {
  const { firmalar, selected, setSelected, filtered } = useFirmaFilter(
    rows,
    (r) => r["Müşteri"]
  );

  const columns: SmartColumn<FaturaListItem>[] = [
    {
      key: "no",
      header: "Fatura No",
      accessor: (r) => r["Fatura No"],
      cell: (r) => (
        <Link
          href={`/faturalar/${r.ID}`}
          className="font-medium text-primary hover:underline"
        >
          {r["Fatura No"]}
        </Link>
      ),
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
        ] satisfies SmartColumn<FaturaListItem>[])
      : []),
    {
      key: "tutar",
      header: "Tutar",
      accessor: (r) => Number(r.Tutar),
      align: "right",
      searchable: false,
      cell: (r) => (
        <span className="tabular-nums text-muted-foreground">
          {formatTL(Number(r.Tutar))}
        </span>
      ),
    },
    {
      key: "kdv",
      header: "KDV",
      accessor: (r) => Number(r.KDV),
      align: "right",
      searchable: false,
      cell: (r) => (
        <span className="tabular-nums text-muted-foreground">
          {formatTL(Number(r.KDV))}
        </span>
      ),
    },
    {
      key: "toplam",
      header: "Toplam",
      accessor: (r) => Number(r.Toplam),
      align: "right",
      searchable: false,
      cell: (r) => (
        <span className="tabular-nums font-medium">
          {formatTL(Number(r.Toplam))}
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
    ...(isAdmin
      ? ([
          {
            key: "mail",
            header: "",
            sortable: false,
            searchable: false,
            align: "right",
            cell: (r) => <MailNotifyButton tur="fatura" id={r.ID} label="Mail" />,
          },
        ] satisfies SmartColumn<FaturaListItem>[])
      : []),
  ];

  return (
    <div className="space-y-3">
      <FirmaFilter firmalar={firmalar} selected={selected} onChange={setSelected} />
      <SmartTable
        rows={filtered}
        columns={columns}
        rowKey={(r, idx) => `${r.ID}-${idx}`}
        searchPlaceholder="Fatura no, proje…"
        emptyMessage="Henüz fatura bulunmuyor."
      />
    </div>
  );
}
