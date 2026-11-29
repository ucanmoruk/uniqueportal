import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getFaturaDetay } from "@/lib/repositories/fatura";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { FaturaDetayTabs } from "./fatura-detay-tabs";

export const dynamic = "force-dynamic";

export default async function FaturaDetayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId)) notFound();

  const user = await requireUser();
  const fatura = await getFaturaDetay(user, numId);
  if (!fatura) notFound();

  return (
    <>
      <PageHeader
        title={`Fatura ${fatura["Fatura No"]}`}
        description={`${formatDate(fatura.Tarih)}${fatura["Müşteri"] ? `  ·  ${fatura["Müşteri"]}` : ""}`}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/faturalar">
                <ArrowLeft className="size-4" /> Listeye dön
              </Link>
            </Button>
            <StatusBadge value={fatura.Durum} />
          </>
        }
      />
      <FaturaDetayTabs fatura={fatura} />
    </>
  );
}
