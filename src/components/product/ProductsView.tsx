import { Suspense } from "react";
import { href, pick, type Locale } from "@/i18n/config";
import { fmt, getMessages } from "@/i18n";
import { getCategories, getProducts } from "@/lib/data";
import { toCard } from "@/lib/view";
import { PageHero } from "../PageHero";
import { ProductBrowser } from "./ProductBrowser";
import { ProductCard } from "./ProductCard";

/** Tüm ürünler ve kategori sayfası için ortak görünüm. */
export async function ProductsView({ locale, category }: { locale: Locale; category?: string }) {
  const m = getMessages(locale);
  const [products, cats] = await Promise.all([getProducts(), getCategories()]);
  const cat = category ? cats.find((c) => c.slug === category) : undefined;
  const list = (category ? products.filter((p) => p.kategori === category) : products).map((p) => toCard(p, locale, cats));
  const catList = cats.map((c) => ({ slug: c.slug, name: pick(c.ad, locale), count: products.filter((p) => p.kategori === c.slug).length }));

  const title = cat ? pick(cat.ad, locale) : m.nav.products;
  const crumbs = [
    { label: m.nav.home, to: href(locale, "home") },
    { label: m.nav.products, to: href(locale, "products") },
    ...(cat ? [{ label: title }] : []),
  ];

  // Arama parametresi okunmadan önce (statik) tam liste gösterilir; JS yüklenince filtreler çalışır.
  const fallback = (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
        {list.map((p, i) => (
          <li key={p.id}>
            <ProductCard p={p} locale={locale} cta={m.common.viewProduct} eager={i < 4} />
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      <PageHero
        kicker={cat ? pick(cat.ad, locale === "tr" ? "en" : "tr") : "MAX-FİT"}
        title={title}
        intro={cat ? (pick(cat.aciklama, locale) || fmt(m.common.productsInCategory, { n: list.length })) : fmt(m.meta.productsDescription, { n: products.length })}
        crumbs={crumbs}
      />
      <Suspense fallback={fallback}>
        <ProductBrowser products={list} categories={catList} activeCategory={category} />
      </Suspense>
    </>
  );
}
