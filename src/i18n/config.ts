import { LOCALES, type L10n, type Locale } from "@/lib/types";

export { LOCALES };
export type { Locale };
export const DEFAULT_LOCALE: Locale = "tr";

export const LOCALE_META: Record<Locale, { label: string; short: string; dir: "ltr" | "rtl"; htmlLang: string; og: string }> = {
  tr: { label: "Türkçe", short: "TR", dir: "ltr", htmlLang: "tr", og: "tr_TR" },
  en: { label: "English", short: "EN", dir: "ltr", htmlLang: "en", og: "en_US" },
  ar: { label: "العربية", short: "AR", dir: "rtl", htmlLang: "ar", og: "ar_AR" },
  ru: { label: "Русский", short: "RU", dir: "ltr", htmlLang: "ru", og: "ru_RU" },
};

export function isLocale(v: string | undefined | null): v is Locale {
  return !!v && (LOCALES as readonly string[]).includes(v);
}

/**
 * Sayfa anahtarı -> klasör adı (dahili) ve her dildeki adres parçası.
 * Klasör adları İngilizce; Türkçe adresler proxy'de bu klasörlere yönlendirilir.
 */
export const ROUTES = {
  home: { internal: "", tr: "", en: "", ar: "", ru: "" },
  products: { internal: "products", tr: "urunler", en: "products", ar: "products", ru: "products" },
  product: { internal: "product", tr: "urun", en: "product", ar: "product", ru: "product" },
  quote: { internal: "quote-list", tr: "teklif-listesi", en: "quote-list", ar: "quote-list", ru: "quote-list" },
  about: { internal: "about", tr: "hakkimizda", en: "about", ar: "about", ru: "about" },
  privateLabel: { internal: "private-label", tr: "fason-uretim", en: "private-label", ar: "private-label", ru: "private-label" },
  catalogue: { internal: "catalogue", tr: "katalog", en: "catalogue", ar: "catalogue", ru: "catalogue" },
  contact: { internal: "contact", tr: "iletisim", en: "contact", ar: "contact", ru: "contact" },
  dealer: { internal: "become-a-dealer", tr: "bayilik", en: "become-a-dealer", ar: "become-a-dealer", ru: "become-a-dealer" },
  faq: { internal: "faq", tr: "sss", en: "faq", ar: "faq", ru: "faq" },
  privacy: { internal: "privacy", tr: "kvkk", en: "privacy", ar: "privacy", ru: "privacy" },
  cookies: { internal: "cookie-policy", tr: "cerez-politikasi", en: "cookie-policy", ar: "cookie-policy", ru: "cookie-policy" },
  portal: { internal: "dealer-portal", tr: "bayi-paneli", en: "dealer-portal", ar: "dealer-portal", ru: "dealer-portal" },
} as const satisfies Record<string, { internal: string } & Record<Locale, string>>;

export type RouteKey = keyof typeof ROUTES;

/** Dile göre adres üretir: href("tr", "product", "eter-sprey") -> /tr/urun/eter-sprey */
export function href(locale: Locale, key: RouteKey, ...rest: string[]) {
  const seg = ROUTES[key][locale];
  return "/" + [locale, seg, ...rest].filter(Boolean).join("/");
}

/** Dahili klasör adresini (/tr/products/x) dile özgü adrese çevirir. */
export function localizePath(locale: Locale, internalPath: string) {
  const parts = internalPath.split("/").filter(Boolean);
  if (parts[0] && isLocale(parts[0])) parts.shift();
  const key = (Object.keys(ROUTES) as RouteKey[]).find((k) => ROUTES[k].internal === (parts[0] ?? ""));
  if (key && parts.length) parts[0] = ROUTES[key][locale];
  return "/" + [locale, ...parts].filter(Boolean).join("/");
}

/** Dile özgü ilk parçayı dahili klasör adına çevirir (proxy için). */
export function internalSegment(locale: Locale, seg: string): string | null {
  for (const k of Object.keys(ROUTES) as RouteKey[]) {
    if (ROUTES[k][locale] === seg && seg !== "") return ROUTES[k].internal;
  }
  return null;
}

/** Çok dilli metinden seçilen dili döndürür; boşsa EN'e, o da boşsa TR'ye düşer. */
export function pick(t: L10n | undefined | null, locale: Locale): string {
  if (!t) return "";
  return (t[locale] && t[locale]!.trim()) || (locale !== "tr" && t.en?.trim()) || t.tr || "";
}
