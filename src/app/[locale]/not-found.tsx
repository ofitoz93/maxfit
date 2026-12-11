"use client";

import Link from "next/link";
import { href } from "@/i18n/config";
import { useI18n } from "@/components/I18nProvider";

export default function NotFound() {
  const { locale, m } = useI18n();
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="font-display text-7xl text-orange">404</p>
      <h1 className="font-display mt-4 text-3xl">{m.notFound.title}</h1>
      <p className="mt-3 text-steel">{m.notFound.text}</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href={href(locale, "home")} className="rounded-lg bg-orange px-6 py-3 font-bold text-ink">
          {m.notFound.cta}
        </Link>
        <Link href={href(locale, "products")} className="rounded-lg border border-line px-6 py-3 font-semibold">
          {m.nav.products}
        </Link>
      </div>
    </section>
  );
}
