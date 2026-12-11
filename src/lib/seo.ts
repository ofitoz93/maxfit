import type { Metadata } from "next";
import { LOCALES, LOCALE_META, href, type Locale, type RouteKey } from "@/i18n/config";
import { SITE_URL } from "./defaults";

/** Sayfa başlığı, açıklama, kanonik adres ve dil karşılıkları (hreflang). */
export function pageMeta(opts: {
  locale: Locale;
  key: RouteKey;
  rest?: string[];
  title: string;
  description: string;
  image?: string | null;
  noindex?: boolean;
}): Metadata {
  const rest = opts.rest ?? [];
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = SITE_URL + href(l, opts.key, ...rest);
  languages["x-default"] = SITE_URL + href("tr", opts.key, ...rest);
  const url = SITE_URL + href(opts.locale, opts.key, ...rest);
  const image = opts.image ? (opts.image.startsWith("http") ? opts.image : SITE_URL + opts.image) : `${SITE_URL}/images/brand/og.png`;
  return {
    title: opts.title,
    description: opts.description.slice(0, 300),
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      siteName: "MAX-FİT",
      title: opts.title,
      description: opts.description.slice(0, 300),
      url,
      locale: LOCALE_META[opts.locale].og,
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description.slice(0, 200), images: [image] },
    robots: opts.noindex ? { index: false, follow: false } : undefined,
  };
}

export function abs(path: string) {
  return path.startsWith("http") ? path : SITE_URL + path;
}

/** JSON-LD'yi güvenli biçimde script etiketine basmak için (</script> kaçışı). */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
