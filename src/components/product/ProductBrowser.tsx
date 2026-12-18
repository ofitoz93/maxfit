"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState, useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { href } from "@/i18n/config";
import { fmt } from "@/i18n";
import { fold } from "@/lib/text";
import type { ProductCardData } from "@/lib/view";
import { useI18n } from "../I18nProvider";
import { IconClose, IconFilter, IconSearch } from "../Icons";

type Cat = { slug: string; name: string; count: number };

/**
 * Ürün listesi: anında arama + kategori ve hacim filtresi.
 * Filtreler adres satırına yazılır (?q=&olcu=) — paylaşılabilir ve geri tuşuyla çalışır.
 */
export function ProductBrowser({ products, categories, activeCategory }: { products: ProductCardData[]; categories: Cat[]; activeCategory?: string }) {
  const { locale, m } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const sizesSel = useMemo(() => (sp.get("olcu") ?? "").split(",").filter(Boolean), [sp]);
  const [panel, setPanel] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Başlıktaki arama ikonu ?q= ile gelir -> kutuya odaklan
  useEffect(() => {
    if (sp.has("q")) inputRef.current?.focus();
    // yalnızca ilk yüklemede
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setParam = (key: string, val: string | null) => {
    const next = new URLSearchParams(sp.toString());
    if (val) next.set(key, val);
    else next.delete(key);
    const s = next.toString();
    router.replace(`${pathname}${s ? `?${s}` : ""}`, { scroll: false });
  };

  // Arama kutusu: yazarken adresi biraz gecikmeyle güncelle
  useEffect(() => {
    const t = setTimeout(() => {
      if ((sp.get("q") ?? "") !== q) setParam("q", q || null);
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const allSizes = useMemo(() => {
    const order = (s: string) => {
      const mm = s.match(/^(\d+(?:[.,]\d+)?)\s*(ML|GR|LT|KG|MM|CM|X)/i);
      if (!mm) return 1e9;
      const n = parseFloat(mm[1].replace(",", "."));
      const mult: Record<string, number> = { ML: 1, GR: 1, LT: 1000, KG: 1000 };
      return n * (mult[mm[2].toUpperCase()] ?? 1e6);
    };
    return [...new Set(products.flatMap((p) => p.sizes))].sort((a, b) => order(a) - order(b) || a.localeCompare(b));
  }, [products]);

  const terms = fold(q).split(" ").filter(Boolean);
  const filtered = products.filter(
    (p) => terms.every((t) => p.search.includes(t)) && (sizesSel.length === 0 || p.sizes.some((s) => sizesSel.includes(s))),
  );

  const toggleSize = (s: string) => {
    const next = sizesSel.includes(s) ? sizesSel.filter((x) => x !== s) : [...sizesSel, s];
    setParam("olcu", next.join(",") || null);
  };
  const hasFilters = !!q || sizesSel.length > 0;

  const filters = (
    <div className="space-y-7">
      <div>
        <h2 className="kicker mb-3 text-steel">{m.common.category}</h2>
        <ul className="space-y-0.5">
          <li>
            <Link
              href={href(locale, "products") + (sp.toString() ? `?${sp}` : "")}
              aria-current={!activeCategory ? "page" : undefined}
              className={`flex justify-between rounded-md px-3 py-2 text-sm ${!activeCategory ? "bg-ink font-semibold text-white" : "hover:bg-paper"}`}
            >
              {m.common.allProducts}
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={href(locale, "products", c.slug) + (sp.toString() ? `?${sp}` : "")}
                aria-current={activeCategory === c.slug ? "page" : undefined}
                className={`flex justify-between rounded-md px-3 py-2 text-sm ${
                  activeCategory === c.slug ? "bg-ink font-semibold text-white" : "hover:bg-paper"
                }`}
              >
                <span>{c.name}</span>
                <span className={activeCategory === c.slug ? "text-orange" : "text-mist"}>{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <fieldset>
        <legend className="kicker mb-3 text-steel">{m.common.sizes}</legend>
        <div className="flex flex-wrap gap-1.5">
          {allSizes.map((s) => {
            const on = sizesSel.includes(s);
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => toggleSize(s)}
                dir="ltr"
                className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
                  on ? "border-orange bg-orange text-ink" : "border-line bg-white text-steel hover:border-ink"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </fieldset>
      {hasFilters && (
        <button
          type="button"
          onClick={() => {
            setQ("");
            router.replace(pathname, { scroll: false });
          }}
          className="text-sm font-semibold text-orange-text underline underline-offset-2"
        >
          {m.common.clearFilters}
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">{m.common.search}</span>
          <IconSearch className="pointer-events-none absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-mist" />
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={m.common.searchPlaceholder}
            className="h-12 w-full rounded-lg border border-line bg-white ps-11 pe-4 text-base shadow-sm outline-none focus:border-orange focus:ring-2 focus:ring-orange/30"
          />
        </label>
        <button
          type="button"
          onClick={() => setPanel(true)}
          className="flex h-12 items-center justify-center gap-2 rounded-lg border border-ink px-4 font-semibold lg:hidden"
          aria-expanded={panel}
          aria-controls="filter-panel"
        >
          <IconFilter /> {m.common.showFilters}
          {sizesSel.length > 0 && <span className="rounded-full bg-orange px-1.5 text-xs text-ink">{sizesSel.length}</span>}
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block" aria-label={m.common.filters}>
          <div className="sticky top-28">{filters}</div>
        </aside>

        {panel && (
          <div id="filter-panel" role="dialog" aria-modal="true" aria-label={m.common.filters} className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setPanel(false)} />
            <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl">{m.common.filters}</h2>
                <button type="button" onClick={() => setPanel(false)} className="grid h-10 w-10 place-items-center rounded-md hover:bg-paper" aria-label={m.nav.close}>
                  <IconClose />
                </button>
              </div>
              {filters}
              <button type="button" onClick={() => setPanel(false)} className="mt-6 w-full rounded-lg bg-ink py-3 font-bold text-white">
                {fmt(m.common.results, { n: filtered.length })}
              </button>
            </div>
          </div>
        )}

        <section aria-live="polite">
          <p className="mb-4 text-sm text-steel">{fmt(m.common.results, { n: filtered.length })}</p>
          {filtered.length === 0 ? (
            <p className="rounded-lg bg-paper p-8 text-center text-steel">{m.common.noResults}</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {filtered.map((p, i) => (
                <li key={p.id}>
                  <MiniCard p={p} eager={i < 4} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function MiniCard({ p, eager }: { p: ProductCardData; eager: boolean }) {
  const { locale, m } = useI18n();
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition hover:-translate-y-0.5 hover:border-orange/60 hover:shadow-xl">
      <div className="border-b border-line bg-ink px-3 py-2.5 text-center">
        <h3 className="font-display text-[0.95rem] leading-snug text-white sm:text-[1.02rem]">
          <Link href={href(locale, "product", p.slug)} className="after:absolute after:inset-0 focus:outline-none">
            {p.name}
          </Link>
        </h3>
      </div>
      <div className="product-stage relative aspect-[4/5]">
        {p.image && (
          <Image
            src={p.image}
            alt={p.name}
            fill
            sizes="(min-width:1280px) 240px, (min-width:768px) 30vw, 46vw"
            className="object-contain p-4 transition duration-300 group-hover:scale-[1.04]"
            loading={eager ? "eager" : "lazy"}
          />
        )}
        <span className="absolute start-2 top-2 max-w-[85%] truncate rounded bg-ink/90 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-white">
          {p.categoryName}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 border-t-2 border-orange p-3 sm:p-4">
        {(() => {
          // Altta her zaman İngilizce ad; üstteki ad zaten İngilizceyse (çeviri onaysız) Türkçe ad gösterilir
          const [text, lang] = p.nameEn !== p.name ? [p.nameEn, "en"] : p.nameTr !== p.name ? [p.nameTr, "tr"] : ["", ""];
          return text ? (
            <p lang={lang} dir="ltr" className="text-center text-[0.8rem] font-semibold leading-snug text-steel">
              {text}
            </p>
          ) : null;
        })()}
        <ul className="mt-auto flex flex-wrap gap-1" aria-label={m.common.sizes}>
          {p.sizes.map((s) => (
            <li key={s} className="rounded border border-line bg-paper px-1.5 py-0.5 text-[0.68rem] font-semibold text-steel" dir="ltr">
              {s}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
