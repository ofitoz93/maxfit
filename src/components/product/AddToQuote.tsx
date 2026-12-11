"use client";

import Link from "next/link";
import { useState } from "react";
import { href } from "@/i18n/config";
import { useI18n } from "../I18nProvider";
import { useQuote } from "../QuoteProvider";
import { IconCheck, IconMinus, IconPlus } from "../Icons";

type V = { id: string; name: string; size: string; pack: string };

/** Ürün sayfasında hacim seçip adet (koli) belirleyerek teklif listesine ekleme. */
export function AddToQuote({
  productId,
  slug,
  name,
  image,
  variants,
}: {
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  variants: V[];
}) {
  const { locale, m } = useI18n();
  const quote = useQuote();
  const [vid, setVid] = useState(variants[0]?.id ?? "");
  const [qty, setQty] = useState(1);
  const [flash, setFlash] = useState(false);
  const v = variants.find((x) => x.id === vid) ?? variants[0];
  if (!v) return null;

  const add = () => {
    quote.add({ productId, slug, variantId: v.id, name, variantName: v.name, size: v.size, image }, qty);
    setFlash(true);
    setTimeout(() => setFlash(false), 2500);
  };
  const inList = quote.ready && quote.has(v.id);

  return (
    <div className="rounded-xl border border-line bg-paper p-4 sm:p-5">
      <fieldset>
        <legend className="kicker mb-3 text-steel">{m.common.variant}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {variants.map((x) => (
            <label
              key={x.id}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border bg-white p-3 text-sm transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-orange ${
                x.id === vid ? "border-orange ring-1 ring-orange" : "border-line hover:border-ink/40"
              }`}
            >
              <input type="radio" name="variant" value={x.id} checked={x.id === vid} onChange={() => setVid(x.id)} className="mt-1 accent-[#f27916]" />
              <span>
                <span className="block font-bold" dir="ltr">
                  {x.size}
                </span>
                <span className="block text-xs text-steel">{x.name}</span>
                <span className="block text-xs text-mist">
                  {m.common.packQty}: {x.pack}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="flex h-12 items-center rounded-lg border border-line bg-white" role="group" aria-label={m.common.quantity}>
          <button type="button" className="grid h-full w-11 place-items-center hover:text-orange-text" onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="-1">
            <IconMinus className="h-4 w-4" />
          </button>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={9999}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Math.min(9999, Number(e.target.value) || 1)))}
            className="h-full w-16 border-x border-line text-center font-bold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
            aria-label={m.common.quantity}
          />
          <button type="button" className="grid h-full w-11 place-items-center hover:text-orange-text" onClick={() => setQty((n) => Math.min(9999, n + 1))} aria-label="+1">
            <IconPlus className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={add}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-orange px-5 font-bold text-ink transition hover:bg-orange-hover sm:flex-none"
        >
          {flash ? <IconCheck /> : <IconPlus />}
          {flash ? m.common.added : m.common.addToQuote}
        </button>
      </div>
      <div aria-live="polite" className="min-h-6 text-sm">
        {inList && (
          <Link href={href(locale, "quote")} className="mt-2 inline-flex items-center gap-1 font-semibold text-orange-text underline underline-offset-2">
            <IconCheck className="h-4 w-4" /> {m.common.inQuote} — {m.nav.quote} →
          </Link>
        )}
      </div>
    </div>
  );
}
