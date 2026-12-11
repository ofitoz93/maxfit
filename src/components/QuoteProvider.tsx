"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** Teklif listesi tarayıcıda (localStorage) tutulur; sunucuya yalnızca form gönderilince gider. */
export type QuoteLine = {
  productId: string;
  slug: string;
  variantId: string;
  name: string; // ürün adı (seçili dilde)
  variantName: string;
  size: string;
  image: string | null;
  qty: number; // koli
};

type Ctx = {
  lines: QuoteLine[];
  ready: boolean;
  add: (l: Omit<QuoteLine, "qty">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  has: (variantId: string) => boolean;
};

const QuoteCtx = createContext<Ctx | null>(null);
const KEY = "mf_quote_v1";

export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<QuoteLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı depolamasından ilk yükleme
      if (raw) setLines(JSON.parse(raw));
    } catch {
      /* bozuk veri: yok say */
    }
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) setLines(e.newValue ? JSON.parse(e.newValue) : []);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const persist = useCallback((next: QuoteLine[]) => {
    setLines(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* depolama kapalı olabilir */
    }
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      lines,
      ready,
      add: (l, qty = 1) => {
        const ex = lines.find((x) => x.variantId === l.variantId);
        persist(ex ? lines.map((x) => (x.variantId === l.variantId ? { ...x, qty: x.qty + qty } : x)) : [...lines, { ...l, qty }]);
      },
      setQty: (variantId, qty) =>
        persist(lines.map((x) => (x.variantId === variantId ? { ...x, qty: Math.max(1, Math.min(9999, Math.round(qty) || 1)) } : x))),
      remove: (variantId) => persist(lines.filter((x) => x.variantId !== variantId)),
      clear: () => persist([]),
      has: (variantId) => lines.some((x) => x.variantId === variantId),
    }),
    [lines, ready, persist],
  );

  return <QuoteCtx.Provider value={value}>{children}</QuoteCtx.Provider>;
}

export function useQuote() {
  const v = useContext(QuoteCtx);
  if (!v) throw new Error("useQuote, QuoteProvider içinde kullanılmalı");
  return v;
}
