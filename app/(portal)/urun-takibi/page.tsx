import { requireUser } from "@/lib/auth";
import { listUrunler } from "@/lib/repositories/urun";
import { PageHeader } from "@/components/page-header";
import { UrunTakibiTable } from "./urun-takibi-table";

export const dynamic = "force-dynamic";

export default async function UrunTakibiPage() {
  const user = await requireUser();
  const rows = await listUrunler(user);

  return (
    <>
      <PageHeader
        title="Ürün Takibi"
        description={`${rows.length} ürün — en güncelden eskiye sıralı. Detay için ürün adına tıklayın.`}
      />
      <UrunTakibiTable rows={rows} />
    </>
  );
}
