import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getUrunDetay } from "@/lib/repositories/urun";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { UrunDetayTabs } from "./urun-detay";

export const dynamic = "force-dynamic";

export default async function UrunDetayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const nID = Number(id);
  if (!Number.isInteger(nID)) notFound();

  const user = await requireUser();
  const urun = await getUrunDetay(user, nID);
  if (!urun) notFound();

  const raporNo = urun.Yayinlandi
    ? (urun.RaporKodu ?? (urun.IcRaporNo != null ? `#${urun.IcRaporNo}` : "—"))
    : "Henüz yayınlanmadı";

  return (
    <>
      <PageHeader
        title={urun.UrunAdi ?? "Ürün"}
        description={`Evrak No: ${urun.EvrakNo ?? "—"}  ·  Rapor No: ${raporNo}`}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/urun-takibi">
              <ArrowLeft className="size-4" /> Listeye dön
            </Link>
          </Button>
        }
      />
      <UrunDetayTabs urun={urun} />
    </>
  );
}
