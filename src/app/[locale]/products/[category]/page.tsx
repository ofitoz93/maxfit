import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, pick } from "@/i18n/config";
import { fmt, getMessages } from "@/i18n";
import { getCategories, getCategory, getProducts } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { ProductsView } from "@/components/product/ProductsView";

type Props = { params: Promise<{ locale: string; category: string }> };

// Panelden sonradan eklenen ürün/kategoriler de ilk ziyarette üretilir
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, category } = await params;
  if (!isLocale(locale)) return {};
  const cat = await getCategory(category);
  if (!cat) return {};
  const m = getMessages(locale);
  const items = (await getProducts()).filter((p) => p.kategori === category);
  const name = pick(cat.ad, locale);
  const sample = items
    .slice(0, 6)
    .map((p) => pick(p.ad, locale))
    .join(", ");
  return pageMeta({
    locale,
    key: "products",
    rest: [category],
    title: `${name} – ${m.meta.productsTitle}`,
    description: pick(cat.aciklama, locale) || `${fmt(m.common.productsInCategory, { n: items.length })}: ${sample}…`,
    image: items[0]?.gorsel.ana,
  });
}

export default async function CategoryPage({ params }: Props) {
  const { locale, category } = await params;
  if (!isLocale(locale)) notFound();
  if (!(await getCategory(category))) notFound();
  return <ProductsView locale={locale} category={category} />;
}
