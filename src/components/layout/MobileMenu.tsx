"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { href } from "@/i18n/config";
import { telHref } from "@/lib/contact";
import { useI18n } from "../I18nProvider";
import { IconClose, IconMenu, IconPhone, IconUser } from "../Icons";
import { LanguageSwitcher } from "./LanguageSwitcher";

type L = { label: string; to: string };

export function MobileMenu({ cats, nav, phone }: { cats: L[]; nav: L[]; phone: string }) {
  const { locale, m } = useI18n();
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [lastPath, setLastPath] = useState(path);

  // Sayfa değişince menüyü kapat
  if (path !== lastPath) {
    setLastPath(path);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        className="grid h-10 w-10 place-items-center rounded-md text-white hover:bg-ink-3"
        aria-label={m.nav.menu}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
      >
        <IconMenu className="h-6 w-6" />
      </button>
      {open && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label={m.nav.menu} className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 end-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-ink text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <LanguageSwitcher compact />
              <button
                ref={closeRef}
                type="button"
                className="grid h-10 w-10 place-items-center rounded-md hover:bg-ink-3"
                aria-label={m.nav.close}
                onClick={() => setOpen(false)}
              >
                <IconClose className="h-6 w-6" />
              </button>
            </div>
            <nav className="flex-1 px-2 py-3" aria-label={m.nav.menu}>
              <Link href={href(locale, "products")} className="block rounded px-3 py-3 text-lg font-bold">
                {m.nav.products}
              </Link>
              <ul className="mb-2 border-s-2 border-orange/60 ms-3">
                {cats.map((c) => (
                  <li key={c.to}>
                    <Link href={c.to} className="block px-4 py-2 text-white/80 hover:text-orange">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul>
                {nav.map((n) => (
                  <li key={n.to}>
                    <Link href={n.to} className="block rounded px-3 py-3 text-lg font-semibold hover:text-orange">
                      {n.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href={href(locale, "faq")} className="block rounded px-3 py-3 text-lg font-semibold hover:text-orange">
                    {m.nav.faq}
                  </Link>
                </li>
              </ul>
            </nav>
            <div className="space-y-2 border-t border-white/10 p-4">
              <Link href={href(locale, "portal")} className="flex items-center gap-2 rounded-md border border-white/15 px-4 py-3 font-semibold">
                <IconUser className="h-5 w-5 text-orange" /> {m.nav.portal}
              </Link>
              <a href={telHref(phone)} className="flex items-center gap-2 rounded-md bg-orange px-4 py-3 font-bold text-ink" dir="ltr">
                <IconPhone className="h-5 w-5" /> {phone}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
