import type { MetadataRoute } from "next";
import { LOCALES, href, type RouteKey } from "@/i18n/config";
import { getCategories, getProducts } from "@/lib/data";
import { abs } from "@/lib/seo";

export const revalidate = 3600;

/** Tüm dillerde tüm herkese açık sayfalar; her adres diğer dillerdeki karşılıklarını hreflang ile bildirir. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, cats] = await Promise.all([getProducts(), getCategories()]);
  const latest = products.reduce((d, p) => (p.guncelleme > d ? p.guncelleme : d), "");
  const lastModified = latest ? new Date(latest) : new Date();

  const entry = (key: RouteKey, rest: string[] = [], priority = 0.6, modified = lastModified): MetadataRoute.Sitemap =>
    LOCALES.map((l) => ({
      url: abs(href(l, key, ...rest)),
      lastModified: modified,
      priority,
      alternates: { languages: { ...Object.fromEntries(LOCALES.map((x) => [x, abs(href(x, key, ...rest))])), "x-default": abs(href("tr", key, ...rest)) } },
    }));

  const pages: [RouteKey, number][] = [
    ["home", 1],
    ["products", 0.9],
    ["about", 0.5],
    ["privateLabel", 0.6],
    ["catalogue", 0.6],
    ["contact", 0.6],
    ["dealer", 0.6],
    ["faq", 0.4],
    ["privacy", 0.2],
    ["cookies", 0.2],
  ];
  return [
    ...pages.flatMap(([k, p]) => entry(k, [], p)),
    ...cats.flatMap((c) => entry("products", [c.slug], 0.8)),
    ...products.flatMap((p) => entry("product", [p.slug], 0.7, p.guncelleme ? new Date(p.guncelleme) : lastModified)),
  ];
}
