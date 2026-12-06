"use client";

import * as React from "react";
import {
  ArrowRight,
  Bell,
  Building2,
  Clock,
  Download,
  FileCheck,
  FileSpreadsheet,
  FileText,
  Info,
  LayoutDashboard,
  LifeBuoy,
  Pause,
  Play,
  PackageSearch,
  Radar,
  Receipt,
  User,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { UniqueLogo } from "@/components/unique-logo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NOKTALAR, TESIS, TURLAR, YAYINLI_TUR } from "@/lib/hijyen/demo-veri";
import type { NumuneTipi, Zon } from "@/lib/hijyen/types";
import { GenelBakis } from "./genel-bakis";
import { Harita } from "./harita";
import { NoktaKarti } from "./nokta-karti";
import { IsiTablosu } from "./isi-tablosu";
import { Trendler } from "./trendler";
import { Aksiyonlar } from "./aksiyonlar";
import { Lejant } from "./ortak";

type Sekme = "genel" | "harita" | "noktalar" | "trendler" | "aksiyonlar" | "raporlar" | "bildirimler";

const FIRMA = "Örnek Firma A.Ş.";
const SON_TUR = YAYINLI_TUR.length - 1;
const selectCls = "h-9 border bg-[var(--uq-input-bg)] px-2.5 text-sm text-[var(--uq-input-text)]";

const SEKMELER: { id: Sekme; label: string }[] = [
  { id: "genel", label: "Genel bakış" },
  { id: "harita", label: "Harita" },
  { id: "noktalar", label: "Noktalar / ısı tablosu" },
  { id: "trendler", label: "Trendler" },
  { id: "aksiyonlar", label: "Aksiyonlar" },
  { id: "raporlar", label: "Raporlar" },
  { id: "bildirimler", label: "Bildirim tercihleri" },
];

export function HijyenDemoIcerik() {
  const [sekme, setSekme] = React.useState<Sekme>("genel");
  const [turIndex, setTurIndex] = React.useState(SON_TUR);
  const [tipFiltre, setTipFiltre] = React.useState<"all" | NumuneTipi>("all");
  const [zonFiltre, setZonFiltre] = React.useState<"all" | Zon>("all");
  const [seciliNoktaId, setSeciliNoktaId] = React.useState(1);
  const [oynat, setOynat] = React.useState(false);

  React.useEffect(() => {
    if (!oynat) return;
    const id = setInterval(() => {
      setTurIndex((t) => {
        if (t >= SON_TUR) {
          setOynat(false);
          return t;
        }
        return t + 1;
      });
    }, 1400);
    return () => clearInterval(id);
  }, [oynat]);

  const noktaSec = React.useCallback((id: number) => {
    setSeciliNoktaId(id);
    setOynat(false);
    setSekme("harita");
  }, []);

  const turSec = React.useCallback((i: number) => {
    setOynat(false);
    setTurIndex(i);
  }, []);

  return (
    <>
            {/* Önizleme uyarısı */}
            <div className="mb-5 flex items-start gap-2.5 border border-primary/30 bg-primary-subtle/40 px-4 py-2.5 text-sm">
              <Info className="size-4 text-primary mt-0.5 shrink-0" />
              <p className="text-muted-foreground">
                <strong className="text-foreground">Önizleme!</strong> Bu sayfada gördüğünüz datalar tamamen örnek olarak bilgi
                vermesi açısından incelenmiştir. Detaylı bilgi için{" "}
                <a
                  href="https://www.uniqueanalyse.com/hizmetler/uretim-yeri-hijyen-haritasi/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline underline-offset-2 hover:no-underline"
                >
                  web sitemizden
                </a>{" "}
                bilgi alabilirsiniz.
              </p>
            </div>

            {/* Pazarlama çağrısı (müşteriye) */}
            <div className="mb-6 border border-primary/40 bg-primary-subtle/30 px-4 py-4 sm:px-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center bg-primary/10 text-primary">
                  <Radar className="size-5" />
                </span>
                <div>
                  <p className="font-semibold text-foreground">
                    Üretim yerinizin mikrobiyal risk haritasını siz de oluşturmak ister misiniz?
                  </p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Tesisinize özel numune planı, kat planı üzerinde risk haritası ve aylık takip. Keşif görüşmesi için
                    bizimle iletişime geçin.
                  </p>
                </div>
              </div>
              <a
                href="https://www.uniqueanalyse.com/hizmetler/uretim-yeri-hijyen-haritasi/#hizli-talep"
                target="_blank"
                rel="noopener noreferrer"
                className="uq-button uq-button--primary uq-button--size-lg shrink-0 no-underline self-start sm:self-auto"
              >
                İletişime geçin <ArrowRight className="size-4" />
              </a>
            </div>

            {/* Başlık + tesis seçici */}
            <div className="mb-5 pb-5 border-b flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-primary mb-1">
                  <Radar className="size-5" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] font-mono text-muted-foreground">
                    Çevresel mikrobiyolojik izleme
                  </span>
                </div>
                <h1 className="text-2xl font-semibold tracking-tight">Hijyen Haritası</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Üretim tesisinizin aylık mikrobiyolojik izleme haritası, trendi ve aksiyonları.
                </p>
              </div>
              <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                Tesis
                <span className="relative">
                  <Building2 className="size-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  <select className={`${selectCls} pl-8 min-w-[240px]`} value={TESIS.id} onChange={() => {}}>
                    <option value={TESIS.id}>{TESIS.ad} — {TESIS.abonelikPaketi}</option>
                  </select>
                </span>
              </label>
            </div>

            {/* Sekmeler */}
            <div className="mb-6 border-b overflow-x-auto">
              <div className="flex gap-1 min-w-max">
                {SEKMELER.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSekme(s.id)}
                    className={`px-3.5 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors ${
                      sekme === s.id
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* İçerik */}
            {sekme === "genel" && <GenelBakis turIndex={turIndex} onNoktaSec={noktaSec} onTurSelect={turSec} />}

            {sekme === "harita" && (
              <HaritaSekmesi
                turIndex={turIndex}
                setTurIndex={turSec}
                oynat={oynat}
                setOynat={setOynat}
                tipFiltre={tipFiltre}
                setTipFiltre={setTipFiltre}
                zonFiltre={zonFiltre}
                setZonFiltre={setZonFiltre}
                seciliNoktaId={seciliNoktaId}
                setSeciliNoktaId={setSeciliNoktaId}
              />
            )}

            {sekme === "noktalar" && <IsiTablosu onNoktaSec={noktaSec} />}
            {sekme === "trendler" && <Trendler onNoktaSec={noktaSec} />}
            {sekme === "aksiyonlar" && <Aksiyonlar onNoktaSec={noktaSec} />}
            {sekme === "raporlar" && <Raporlar />}
            {sekme === "bildirimler" && <Bildirimler />}
    </>
  );
}

/**
 * Herkese açık reklam/önizleme sayfası (/hijyen-onizleme) için sahte portal
 * kabuğu. Portal içi sürüm (giriş arkasında, /hijyen) gerçek kabuğu
 * kullandığından yalnızca HijyenDemoIcerik'i render eder.
 */
export function HijyenOnizleme() {
  return (
    <div className="min-h-screen bg-background text-foreground lg:grid" style={{ gridTemplateColumns: "256px minmax(0,1fr)" }}>
      <FauxSidebar />
      <div className="flex flex-col min-w-0">
        <FauxTopbar />
        <main className="flex-1 min-w-0">
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <HijyenDemoIcerik />
          </div>
        </main>
      </div>
    </div>
  );
}

/* ---------------- Harita sekmesi ---------------- */

function HaritaSekmesi(props: {
  turIndex: number;
  setTurIndex: (i: number) => void;
  oynat: boolean;
  setOynat: (b: boolean) => void;
  tipFiltre: "all" | NumuneTipi;
  setTipFiltre: (t: "all" | NumuneTipi) => void;
  zonFiltre: "all" | Zon;
  setZonFiltre: (z: "all" | Zon) => void;
  seciliNoktaId: number;
  setSeciliNoktaId: (id: number) => void;
}) {
  const { turIndex, setTurIndex, oynat, setOynat, tipFiltre, setTipFiltre, zonFiltre, setZonFiltre, seciliNoktaId, setSeciliNoktaId } = props;
  const tur = YAYINLI_TUR[turIndex];

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center border">
          <button
            type="button"
            onClick={() => setOynat(!oynat)}
            className="px-3 h-9 inline-flex items-center gap-1.5 text-sm border-r hover:bg-accent/40"
            aria-pressed={oynat}
          >
            {oynat ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
            {oynat ? "Durdur" : "Oynat"}
          </button>
          {YAYINLI_TUR.map((t, i) => (
            <button
              key={t.no}
              type="button"
              onClick={() => setTurIndex(i)}
              className={`px-3 h-9 text-sm -ml-px border-l first:border-l-0 transition-colors ${
                i === turIndex ? "bg-primary text-primary-foreground" : "hover:bg-accent/40"
              }`}
              aria-pressed={i === turIndex}
            >
              {t.no}. tur
            </button>
          ))}
        </div>

        <select className={selectCls} value={tipFiltre} onChange={(e) => setTipFiltre(e.target.value as "all" | NumuneTipi)} aria-label="Numune tipi filtresi">
          <option value="all">Tüm tipler</option>
          <option value="Y">Yüzey</option>
          <option value="H">Hava</option>
          <option value="P">Personel</option>
          <option value="S">Su</option>
        </select>
        <select className={selectCls} value={String(zonFiltre)} onChange={(e) => setZonFiltre(e.target.value === "all" ? "all" : (Number(e.target.value) as Zon))} aria-label="Zon filtresi">
          <option value="all">Tüm zonlar</option>
          <option value="1">Zon 1</option>
          <option value="2">Zon 2</option>
          <option value="3">Zon 3</option>
          <option value="4">Zon 4</option>
        </select>
        <span className="text-xs text-muted-foreground ml-auto">
          {tur.ad} · yayın {tur.yayinTarihi ? new Date(tur.yayinTarihi).toLocaleDateString("tr-TR") : "—"}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          <Harita
            turIndex={turIndex}
            tipFiltre={tipFiltre}
            zonFiltre={zonFiltre}
            seciliNoktaId={seciliNoktaId}
            onSelect={setSeciliNoktaId}
          />
          <Lejant />
        </div>

        <Card className="lg:sticky lg:top-4 h-fit">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle>Nokta kartı</CardTitle>
            <select
              className={`${selectCls} max-w-[200px]`}
              value={seciliNoktaId}
              onChange={(e) => setSeciliNoktaId(Number(e.target.value))}
              aria-label="Nokta seç"
            >
              {NOKTALAR.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.kod} · {n.ad}
                </option>
              ))}
            </select>
          </CardHeader>
          <CardContent>
            <NoktaKarti noktaId={seciliNoktaId} turIndex={turIndex} onTurSelect={setTurIndex} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* ---------------- Raporlar ---------------- */

function Raporlar() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Her tur için indirilebilir aylık rapor ve dönem özetleri. Canlı sürümde PDF, portalın mevcut yazdır-tabanlı
        şablonuyla (teklif baskısındaki gibi) üretilir.
      </p>
      <div className="border divide-y">
        {TURLAR.map((t) => (
          <div key={t.no} className="px-4 py-3 flex items-center gap-3">
            <FileText className="size-4 text-muted-foreground shrink-0" />
            <span className="flex-1 min-w-0">
              <span className="text-sm font-medium">{t.ad} — aylık mikrobiyolojik izleme raporu</span>
              <span className="block text-xs text-muted-foreground">
                {t.durum === "Yayınlandı"
                  ? `Yayın: ${new Date(t.yayinTarihi!).toLocaleDateString("tr-TR")}`
                  : `Planlandı: ${new Date(t.planlananTarih).toLocaleDateString("tr-TR")}`}
              </span>
            </span>
            {t.durum === "Yayınlandı" ? (
              <button type="button" className="uq-button uq-button--secondary uq-button--size-sm" title="Önizlemede pasif">
                <Download className="size-4" /> PDF
              </button>
            ) : (
              <span className="uq-badge uq-badge--tag-orange">{t.durum}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Bildirim tercihleri ---------------- */

function Bildirimler() {
  const secenekler = [
    { id: "tur", label: "Yeni tur yayınlandı", desc: "Bir turun sonuçları portala işlendiğinde e-posta al." },
    { id: "aksiyon", label: "Aksiyon / kritik bulgu", desc: "Bir nokta aksiyon ya da kritik seviyeye geçtiğinde haber ver." },
    { id: "ozet", label: "Aylık özet", desc: "Her tur sonrası tesis skoru ve dikkat noktaları özeti." },
  ];
  return (
    <Card>
      <CardHeader><CardTitle>Bildirim tercihleri</CardTitle></CardHeader>
      <CardContent className="divide-y p-0">
        {secenekler.map((s, i) => (
          <label key={s.id} className="flex items-start gap-3 px-6 py-4 cursor-pointer">
            <input type="checkbox" defaultChecked={i < 2} className="mt-0.5 size-4 accent-[var(--uq-color-brand-primary)]" />
            <span>
              <span className="block text-sm font-medium">{s.label}</span>
              <span className="block text-xs text-muted-foreground">{s.desc}</span>
            </span>
          </label>
        ))}
        <p className="px-6 py-3 text-xs text-muted-foreground">
          Kullanıcı bazında ayarlanır. Önizlemede kaydetme pasiftir.
        </p>
      </CardContent>
    </Card>
  );
}

/* ---------------- Faux portal shell ---------------- */

type FauxNavGrup = {
  grup: string;
  items: { label: string; icon: React.ComponentType<{ className?: string }>; aktif?: boolean }[];
};

const NAV: FauxNavGrup[] = [
  { grup: "Genel", items: [{ label: "Dashboard", icon: LayoutDashboard }] },
  {
    grup: "İşlemler",
    items: [
      { label: "Test Talepleri", icon: FileText },
      { label: "Ürün Takibi", icon: PackageSearch },
      { label: "Hijyen Haritası", icon: Radar, aktif: true },
      { label: "Teklifler", icon: FileSpreadsheet },
      { label: "Termin Takibi", icon: Clock },
      { label: "Belgelerim", icon: FileCheck },
    ],
  },
  { grup: "Finans", items: [{ label: "Faturalar", icon: Receipt }] },
  { grup: "Yardım", items: [{ label: "Destek Talepleri", icon: LifeBuoy }] },
  { grup: "Hesap", items: [{ label: "Bildirimler", icon: Bell }, { label: "Hesabım", icon: User }] },
];

function FauxSidebar() {
  return (
    <aside className="hidden lg:flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border sticky top-0 h-screen w-64 font-mono">
      <div className="border-b border-sidebar-border px-5 py-5">
        <UniqueLogo size="md" />
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {NAV.map((g) => (
          <div key={g.grup} className="mb-5 last:mb-0">
            <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-muted">{g.grup}</div>
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const Icon = it.icon;
                const aktif = it.aktif === true;
                return (
                  <li key={it.label}>
                    <span
                      className={`flex items-center gap-3 px-3 py-2.5 relative ${
                        aktif
                          ? "bg-[var(--uq-sidebar-item-bg-active)] text-[var(--uq-sidebar-item-text-active)]"
                          : "text-[var(--uq-sidebar-item-text)]"
                      }`}
                    >
                      {aktif && <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[var(--uq-color-brand-primary)]" />}
                      <Icon className={`size-[18px] shrink-0 ${aktif ? "text-[var(--uq-sidebar-icon-active)]" : "text-[var(--uq-sidebar-icon-default)]"}`} />
                      <span className="text-[14px] font-medium">{it.label}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="inline-flex items-center justify-center size-9 bg-sidebar-accent text-sidebar-accent-foreground font-medium text-xs">ÖF</div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{FIRMA}</div>
            <div className="text-[10px] text-sidebar-muted uppercase tracking-wider">ÖRNEK · Müşteri</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function FauxTopbar() {
  return (
    <header className="hidden lg:flex sticky top-0 z-20 items-center justify-between border-b bg-[var(--uq-topbar-bg)] px-6 h-12">
      <div className="flex items-center gap-2.5">
        <Radar className="size-4 text-foreground" />
        <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-foreground">Hijyen Haritası</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{FIRMA}</span>
        <ThemeToggle />
      </div>
    </header>
  );
}
