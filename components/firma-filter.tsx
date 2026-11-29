"use client";

import * as React from "react";
import { Building2, ChevronDown, Check, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Satır listesinden firma kümesini çıkarır ve seçime göre filtreler.
 * Tek firma varsa doğrudan seçili başlar (müşteri kullanıcıları için).
 */
export function useFirmaFilter<T>(
  rows: T[],
  getFirma: (row: T) => string | null | undefined
) {
  const firmalar = React.useMemo(() => {
    const s = new Set<string>();
    for (const r of rows) {
      const f = (getFirma(r) ?? "").trim();
      if (f) s.add(f);
    }
    return [...s].sort((a, b) => a.localeCompare(b, "tr-TR"));
  }, [rows, getFirma]);

  const [selected, setSelected] = React.useState<Set<string>>(() =>
    firmalar.length === 1 ? new Set(firmalar) : new Set()
  );

  const filtered = React.useMemo(() => {
    if (selected.size === 0) return rows;
    return rows.filter((r) => selected.has((getFirma(r) ?? "").trim()));
  }, [rows, selected, getFirma]);

  return { firmalar, selected, setSelected, filtered };
}

export function FirmaFilter({
  firmalar,
  selected,
  onChange,
  className,
}: {
  firmalar: string[];
  selected: Set<string>;
  onChange: (next: Set<string>) => void;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    if (open) {
      document.addEventListener("mousedown", onClick);
      return () => document.removeEventListener("mousedown", onClick);
    }
  }, [open]);

  if (firmalar.length === 0) return null;

  // Tek firma — statik bağlam etiketi (filtre gereksiz).
  if (firmalar.length === 1) {
    return (
      <div
        className={cn(
          "uq-cut-sm inline-flex items-center gap-2 border border-border bg-card px-3 py-2 text-sm",
          className
        )}
      >
        <Building2 className="size-4 text-muted-foreground" />
        <span className="font-medium">{firmalar[0]}</span>
      </div>
    );
  }

  const term = q.trim().toLocaleLowerCase("tr-TR");
  const gorunen = term
    ? firmalar.filter((f) => f.toLocaleLowerCase("tr-TR").includes(term))
    : firmalar;

  const count = selected.size;
  const etiket =
    count === 0
      ? "Tüm firmalar"
      : count === 1
        ? [...selected][0]
        : `${count} firma seçili`;

  function toggle(f: string) {
    const next = new Set(selected);
    if (next.has(f)) next.delete(f);
    else next.add(f);
    onChange(next);
  }

  return (
    <div ref={ref} className={cn("relative w-full sm:w-80", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "uq-cut-sm flex w-full items-center gap-2 border px-3 py-2 text-sm transition-colors",
          count > 0
            ? "border-primary/40 bg-primary-subtle/30"
            : "border-border bg-card hover:bg-accent/40"
        )}
      >
        <Building2 className="size-4 shrink-0 text-muted-foreground" />
        <span className={cn("truncate", count === 0 && "text-muted-foreground")}>
          {etiket}
        </span>
        {count > 0 && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onChange(new Set());
            }}
            className="ml-auto inline-flex items-center text-muted-foreground hover:text-foreground"
            aria-label="Firma seçimini temizle"
          >
            <X className="size-4" />
          </span>
        )}
        <ChevronDown className={cn("size-4 text-muted-foreground", count === 0 && "ml-auto")} />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full border border-border bg-popover text-popover-foreground shadow-lg">
          <div className="relative border-b p-2">
            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Firma ara…"
              className="w-full bg-transparent py-1.5 pl-7 pr-2 text-sm outline-none"
              autoFocus
            />
          </div>
          <div className="max-h-64 overflow-y-auto py-1">
            {gorunen.length === 0 ? (
              <div className="px-3 py-4 text-center text-sm text-muted-foreground">
                Firma bulunamadı.
              </div>
            ) : (
              gorunen.map((f) => {
                const isSel = selected.has(f);
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => toggle(f)}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-accent"
                  >
                    <span
                      className={cn(
                        "inline-flex size-4 shrink-0 items-center justify-center border",
                        isSel
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input"
                      )}
                    >
                      {isSel && <Check className="size-3" />}
                    </span>
                    <span className="truncate">{f}</span>
                  </button>
                );
              })
            )}
          </div>
          {count > 0 && (
            <div className="border-t p-1.5">
              <button
                type="button"
                onClick={() => onChange(new Set())}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <X className="size-3" /> Seçimi temizle ({count})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
