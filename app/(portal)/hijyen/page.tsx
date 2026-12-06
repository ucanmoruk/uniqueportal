import type { Metadata } from "next";
import { HijyenDemoIcerik } from "@/components/hijyen/onizleme";

/**
 * Hijyen Haritası — portal içi DEMO (giriş arkasında, /hijyen).
 *
 * Müşteri portalını gezen firmalar bu modülü keşfedip inceleyebilsin diye
 * eklenen tanıtım/önizleme sayfası. Örnek tesis verisiyle çalışır;
 * veritabanına ve firmaya BAĞLI DEĞİLDİR (herkese aynı örnek gösterilir).
 * İçerik `HijyenDemoIcerik`; portal kabuğunu (sidebar + topbar) layout sağlar.
 *
 * Gerçek, firmaya özel modül ileride ayrı bir rota olarak kurulacak
 * (requireUser() + scopeByFirma() + MySQL Hijyen… tabloları).
 */
export const metadata: Metadata = {
  title: "Hijyen Haritası",
};

export default function HijyenDemoSayfasi() {
  return <HijyenDemoIcerik />;
}
