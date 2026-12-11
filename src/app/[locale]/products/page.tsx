import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { fmt, getMessages } from "@/i18n";
import { getProducts } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { ProductsView } from "@/components/product/ProductsView";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  const n = (await getProducts()).length;
  return pageMeta({ locale, key: "products", title: m.meta.productsTitle, description: fmt(m.meta.productsDescription, { n }) });
}

export default async function ProductsPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <ProductsView locale={locale} />;
}
