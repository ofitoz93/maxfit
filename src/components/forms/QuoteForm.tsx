"use client";

import Link from "next/link";
import Image from "next/image";
import { href } from "@/i18n/config";
import { fmt } from "@/i18n";
import { submitQuote } from "@/app/actions/public";
import { useI18n } from "../I18nProvider";
import { useQuote } from "../QuoteProvider";
import { Consent, Field, Honeypot, useFormSubmit } from "./Fields";
import { ErrorLine, SuccessBox } from "./FormStatus";
import { IconMinus, IconPlus, IconTrash } from "../Icons";

export function QuoteForm() {
  const { locale, m } = useI18n();
  const q = useQuote();
  const { state, bad, submit } = useFormSubmit(submitQuote);

  if (state === "done") {
    return (
      <div className="mx-auto max-w-2xl">
        <SuccessBox title={m.quote.successTitle} text={m.quote.successText} />
        <Link href={href(locale, "products")} className="mt-6 inline-block font-semibold text-orange-text underline">
          {m.common.allProducts} →
        </Link>
      </div>
    );
  }

  if (!q.ready) return <div className="h-64 animate-pulse rounded-xl bg-paper" />;

  if (q.lines.length === 0) {
    return (
      <div className="rounded-xl bg-paper p-10 text-center">
        <p className="text-lg text-steel">{m.quote.empty}</p>
        <Link href={href(locale, "products")} className="mt-5 inline-flex h-11 items-center rounded-lg bg-orange px-6 font-bold text-ink hover:bg-orange-hover">
          {m.quote.emptyCta}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
      <section aria-labelledby="items-h">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="items-h" className="font-display text-xl">
            {fmt(m.quote.itemsTitle, { n: q.lines.length })}
          </h2>
          <button type="button" onClick={() => q.clear()} className="text-sm text-steel underline hover:text-ink">
            {m.quote.clear}
          </button>
        </div>
        <ul className="divide-y divide-line rounded-xl border border-line">
          {q.lines.map((l) => (
            <li key={l.variantId} className="flex gap-3 p-3 sm:gap-4 sm:p-4">
              <div className="product-stage relative h-20 w-16 shrink-0 overflow-hidden rounded-md">
                {l.image && <Image src={l.image} alt="" fill sizes="64px" className="object-contain p-1" />}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={href(locale, "product", l.slug)} className="font-semibold hover:text-orange-text">
                  {l.name}
                </Link>
                <p className="text-sm text-steel">
                  <span dir="ltr">{l.size}</span> · {l.variantName}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex h-9 items-center rounded-md border border-line" role="group" aria-label={m.common.quantity}>
                    <button type="button" className="grid h-full w-8 place-items-center" onClick={() => q.setQty(l.variantId, l.qty - 1)} aria-label="-1">
                      <IconMinus className="h-3.5 w-3.5" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      value={l.qty}
                      onChange={(e) => q.setQty(l.variantId, Number(e.target.value))}
                      className="h-full w-12 border-x border-line text-center text-sm font-bold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                      aria-label={`${m.common.quantity}: ${l.name} ${l.size}`}
                    />
                    <button type="button" className="grid h-full w-8 place-items-center" onClick={() => q.setQty(l.variantId, l.qty + 1)} aria-label="+1">
                      <IconPlus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="text-xs text-mist">{m.common.packQty}</span>
                  <button
                    type="button"
                    onClick={() => q.remove(l.variantId)}
                    className="ms-auto inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm text-steel hover:bg-paper hover:text-red-700"
                  >
                    <IconTrash className="h-4 w-4" /> <span className="max-sm:sr-only">{m.quote.remove}</span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="form-h" className="rounded-xl border border-line bg-paper p-5 sm:p-6">
        <h2 id="form-h" className="font-display mb-4 text-xl">
          {m.quote.formTitle}
        </h2>
        <form
          className="relative space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const r = await submit(e.currentTarget, {
              dil: locale,
              kalemler: q.lines.map((l) => ({ variantId: l.variantId, adet: l.qty })),
            });
            if (r.ok) q.clear();
          }}
          noValidate={false}
        >
          <Honeypot />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="ad" label={m.quote.name} required autoComplete="name" invalid={bad.includes("ad")} />
            <Field name="firma" label={m.quote.company} autoComplete="organization" />
            <Field name="eposta" type="email" label={m.quote.email} required autoComplete="email" invalid={bad.includes("eposta")} />
            <Field name="telefon" type="tel" label={m.quote.phone} required autoComplete="tel" invalid={bad.includes("telefon")} />
          </div>
          <Field name="sehir" label={m.quote.city} autoComplete="address-level2" />
          <Field name="mesaj" label={m.quote.message} textarea rows={3} />
          <Consent invalid={bad.includes("onay")} />
          <ErrorLine show={state === "error"} />
          <button
            type="submit"
            disabled={state === "sending"}
            className="h-12 w-full rounded-lg bg-orange font-bold text-ink transition hover:bg-orange-hover disabled:opacity-60"
          >
            {state === "sending" ? m.common.sending : m.quote.submit}
          </button>
        </form>
      </section>
    </div>
  );
}
