"use client";

import Link from "next/link";
import { href } from "@/i18n/config";
import { useI18n } from "../I18nProvider";
import { useQuote } from "../QuoteProvider";
import { IconList } from "../Icons";

export function QuoteButton() {
  const { locale, m } = useI18n();
  const { lines, ready } = useQuote();
  const n = lines.length;
  return (
    <Link
      href={href(locale, "quote")}
      className="relative flex h-10 items-center gap-2 rounded-md bg-orange px-3 text-sm font-bold text-ink transition hover:bg-orange-hover"
      aria-label={`${m.nav.quote}${ready && n ? ` (${n})` : ""}`}
    >
      <IconList className="h-5 w-5" />
      <span className="hidden sm:inline">{m.nav.quote}</span>
      {ready && n > 0 && (
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[0.7rem] font-bold text-white" aria-hidden>
          {n}
        </span>
      )}
    </Link>
  );
}
