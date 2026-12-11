"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_META, ROUTES, type Locale, type RouteKey } from "@/i18n/config";
import { useI18n } from "../I18nProvider";
import { IconGlobe } from "../Icons";

/** Aynı sayfanın diğer dildeki adresi: /tr/urunler/temizleme -> /en/products/temizleme */
function switchPath(path: string, to: Locale) {
  const parts = path.split("/").filter(Boolean);
  const from = parts[0] as Locale;
  parts[0] = to;
  if (parts[1]) {
    const key = (Object.keys(ROUTES) as RouteKey[]).find((k) => ROUTES[k][from] === parts[1] || ROUTES[k].internal === parts[1]);
    if (key) parts[1] = ROUTES[key][to];
  }
  return "/" + parts.filter(Boolean).join("/");
}

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, m } = useI18n();
  const path = usePathname() || `/${locale}`;
  return (
    <nav aria-label={m.nav.language} className="flex items-center gap-1">
      {!compact && <IconGlobe className="h-4 w-4 text-mist" />}
      <ul className="flex items-center gap-0.5">
        {LOCALES.map((l) => (
          <li key={l}>
            <Link
              href={switchPath(path, l)}
              hrefLang={l}
              lang={l}
              aria-current={l === locale ? "true" : undefined}
              onClick={() => {
                document.cookie = `mf_locale=${l};path=/;max-age=31536000;samesite=lax`;
              }}
              className={`rounded px-2 py-1 text-xs font-semibold transition ${
                l === locale ? "bg-orange text-ink" : "text-white/70 hover:text-white"
              }`}
              title={LOCALE_META[l].label}
            >
              {LOCALE_META[l].short}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
