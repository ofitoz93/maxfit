import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale, pick } from "@/i18n/config";
import { fmt, getMessages } from "@/i18n";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { IconDownload } from "@/components/Icons";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({ locale, key: "catalogue", title: m.catalogue.title, description: m.catalogue.text });
}

export default async function CataloguePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = getMessages(locale);
  const [s, cats, products] = await Promise.all([getSettings(), getCategories(), getProducts()]);
  return (
    <>
      <PageHero title={m.catalogue.title} intro={m.catalogue.text} crumbs={[{ label: m.nav.home, to: href(locale, "home") }, { label: m.catalogue.title }]} />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 lg:grid-cols-[360px_1fr] lg:px-6">
        <div className="relative mx-auto aspect-[595/842] w-full max-w-[360px] overflow-hidden rounded-lg bg-ink shadow-2xl ring-1 ring-black/10">
          <div className="absolute inset-0 bg-[linear-gradient(160deg,#2a2e33_0%,#17191b_60%)]" />
          <div className="absolute inset-x-0 top-0 h-2 bg-orange" />
          <Image src="/images/brand/logo-koyu-zemin.png" alt="" width={2538} height={513} className="absolute start-6 top-10 h-8 w-auto" />
          <p className="font-display absolute start-6 top-24 text-4xl leading-none text-white">
            {m.catalogue.title.split(" ").map((w) => (
              <span key={w} className="block">
                {w}
              </span>
            ))}
          </p>
          <div className="absolute inset-x-0 bottom-0 flex h-[45%] items-end justify-center gap-0">
            {products
              .filter((p) => p.gorsel.ana)
              .filter((_, i) => i % 9 === 0)
              .slice(0, 7)
              .map((p) => (
                <div key={p.id} className="relative h-[70%] w-[14%]">
                  <Image src={p.gorsel.ana!} alt="" fill sizes="60px" className="object-contain object-bottom" />
                </div>
              ))}
          </div>
        </div>
        <div>
          <a href={s.katalogPdf} download className="inline-flex h-14 items-center gap-3 rounded-lg bg-orange px-7 text-lg font-bold text-ink hover:bg-orange-hover">
            <IconDownload className="h-6 w-6" /> {m.common.downloadCatalogue}
          </a>
          <p className="mt-2 text-sm text-mist">{m.catalogue.fileInfo}</p>
          <a href={s.katalogPdf} target="_blank" rel="noopener" className="mt-1 inline-block text-sm font-semibold text-orange-text underline">
            PDF ↗
          </a>
          <ul className="mt-10 grid gap-2 sm:grid-cols-2">
            {cats.map((c) => (
              <li key={c.slug}>
                <Link href={href(locale, "products", c.slug)} className="flex items-center justify-between rounded-lg border border-line px-4 py-3 hover:border-orange">
                  <span className="font-semibold">{pick(c.ad, locale)}</span>
                  <span className="text-sm text-mist">{fmt(m.common.productsInCategory, { n: products.filter((p) => p.kategori === c.slug).length })}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
