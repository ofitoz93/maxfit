import Link from "next/link";
import Image from "next/image";
import { href, pick, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages/tr";
import type { Category, Settings } from "@/lib/types";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { QuoteButton } from "./QuoteButton";
import { IconPhone, IconMail, IconSearch, IconUser } from "../Icons";
import { telHref } from "@/lib/contact";

export function Header({ locale, m, categories, settings }: { locale: Locale; m: Messages; categories: Category[]; settings: Settings }) {
  const nav = [
    { label: m.nav.about, to: href(locale, "about") },
    { label: m.nav.privateLabel, to: href(locale, "privateLabel") },
    { label: m.nav.catalogue, to: href(locale, "catalogue") },
    { label: m.nav.dealer, to: href(locale, "dealer") },
    { label: m.nav.contact, to: href(locale, "contact") },
  ];
  const cats = categories.map((c) => ({ label: pick(c.ad, locale), to: href(locale, "products", c.slug) }));

  return (
    <header className="sticky top-0 z-40 bg-ink text-white shadow-[0_1px_0_0_rgba(255,255,255,0.06)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:rounded focus:bg-orange focus:px-3 focus:py-2 focus:text-ink">
        {m.nav.skip}
      </a>
      {/* Üst şerit */}
      <div className="hidden border-b border-white/5 bg-ink-2 md:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 text-xs text-white/70 lg:px-6">
          <div className="flex items-center gap-5">
            <a href={telHref(settings.telefon)} className="flex items-center gap-1.5 hover:text-white" dir="ltr">
              <IconPhone className="h-3.5 w-3.5 text-orange" />
              {settings.telefon}
            </a>
            {settings.eposta && (
              <a href={`mailto:${settings.eposta}`} className="flex items-center gap-1.5 hover:text-white">
                <IconMail className="h-3.5 w-3.5 text-orange" />
                {settings.eposta}
              </a>
            )}
          </div>
          <div className="flex items-center gap-4">
            <Link href={href(locale, "portal")} className="flex items-center gap-1.5 hover:text-white">
              <IconUser className="h-3.5 w-3.5 text-orange" />
              {m.nav.portal}
            </Link>
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      {/* Ana menü */}
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 lg:h-[72px] lg:px-6">
        <Link href={href(locale, "home")} className="shrink-0" aria-label={`MAX-FİT — ${m.nav.home}`}>
          <Image src="/images/brand/logo-koyu-zemin.png" alt="MAX-FİT" width={2538} height={513} preload className="h-7 w-auto lg:h-8" sizes="200px" />
        </Link>

        <nav aria-label="Ana menü" className="ms-4 hidden flex-1 lg:block">
          <ul className="flex items-center gap-1 text-[0.92rem] font-medium">
            <li className="group relative">
              <Link href={href(locale, "products")} className="flex h-16 items-center px-3 hover:text-orange lg:h-[72px]">
                {m.nav.products}
                <span aria-hidden className="ms-1 text-orange">▾</span>
              </Link>
              <div className="invisible absolute start-0 top-full w-[34rem] translate-y-1 rounded-b-lg border-t-2 border-orange bg-ink-2 p-4 opacity-0 shadow-2xl transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <ul className="grid grid-cols-2 gap-1">
                  {cats.map((c) => (
                    <li key={c.to}>
                      <Link href={c.to} className="block rounded px-3 py-2 hover:bg-ink-3 hover:text-orange">
                        {c.label}
                      </Link>
                    </li>
                  ))}
                  <li className="col-span-2 mt-1 border-t border-white/10 pt-2">
                    <Link href={href(locale, "products")} className="block rounded px-3 py-2 font-semibold text-orange hover:bg-ink-3">
                      {m.common.allProducts} →
                    </Link>
                  </li>
                </ul>
              </div>
            </li>
            {nav.map((n) => (
              <li key={n.to}>
                <Link href={n.to} className="flex h-16 items-center px-3 hover:text-orange lg:h-[72px]">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <Link
            href={`${href(locale, "products")}?q=`}
            className="grid h-10 w-10 place-items-center rounded-md text-white/80 hover:bg-ink-3 hover:text-white"
            aria-label={m.common.search}
          >
            <IconSearch />
          </Link>
          <QuoteButton />
          <MobileMenu cats={cats} nav={nav} phone={settings.telefon} />
        </div>
      </div>
    </header>
  );
}
