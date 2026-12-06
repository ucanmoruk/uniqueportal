import type { Metadata } from "next";
import { HijyenOnizleme } from "@/components/hijyen/onizleme";

/**
 * Hijyen Haritası — bağımsız ÖNİZLEME sayfası.
 *
 * Geçici gösterim amaçlıdır: örnek tesis verisiyle çalışır, veritabanına
 * ve oturuma bağlı DEĞİLDİR. Giriş gerektirmemesi için `proxy.ts` içinde
 * public path olarak işaretlenmiştir (canlıya çıkmadan kaldırılmalı).
 * Gerçek modül `app/(portal)/hijyen-haritasi/` altında, requireUser() +
 * scopeByFirma() ile kurulacaktır.
 */
export const metadata: Metadata = {
  title: "Hijyen Haritası — Önizleme",
  robots: { index: false, follow: false },
};

export default function HijyenOnizlemePage() {
  return <HijyenOnizleme />;
}
