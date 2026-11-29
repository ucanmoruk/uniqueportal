import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getUrunFoto } from "@/lib/repositories/urun";

export const dynamic = "force-dynamic";

/**
 * Ürün (numune) fotoğrafını erişim kontrollü olarak servisler.
 * Kaynak: ng_public_NumuneFotoBlob.FotoData (RaporID = NKR.ID = nID).
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const nID = Number(id);
  if (!Number.isInteger(nID)) {
    return new NextResponse("Bad request", { status: 400 });
  }

  // Birden fazla görsel için index (varsayılan 0).
  const iRaw = new URL(req.url).searchParams.get("i");
  const index = iRaw != null && /^\d+$/.test(iRaw) ? Number(iRaw) : 0;

  let user;
  try {
    user = await requireUser();
  } catch {
    return new NextResponse("Yetkisiz", { status: 401 });
  }

  const foto = await getUrunFoto(user, nID, index);
  if (!foto) {
    return new NextResponse("Fotoğraf bulunamadı veya erişim yetkiniz yok.", {
      status: 404,
    });
  }

  return new NextResponse(new Uint8Array(foto.data), {
    status: 200,
    headers: {
      "Content-Type": foto.mime,
      "Content-Length": String(foto.data.length),
      "Cache-Control": "private, max-age=600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
