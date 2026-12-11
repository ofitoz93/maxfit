import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES, LOCALE_META, href, isLocale, pick } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { getCategories, getSettings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { IconArrow } from "@/components/Icons";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const s = await getSettings();
  return pageMeta({ locale, key: "privateLabel", title: pick(s.fasonBaslik, locale), description: pick(s.fasonMetin, locale), image: "/images/brand/fason-bos-ambalaj.png" });
}

export default async function PrivateLabelPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = getMessages(locale);
  const [s, cats] = await Promise.all([getSettings(), getCategories()]);
  const title = pick(s.fasonBaslik, locale);
  // Katalogdaki gibi metin tüm dillerde altta gösterilir
  const others = LOCALES.filter((l) => l !== locale && s.fasonMetin[l]);
  return (
    <>
      <PageHero kicker="Private Label" title={title} crumbs={[{ label: m.nav.home, to: href(locale, "home") }, { label: title }]} />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 lg:grid-cols-[1.2fr_1fr] lg:px-6">
        <div>
          <p className="font-display text-2xl leading-snug">{pick(s.fasonMetin, locale)}</p>
          <p className="mt-6 text-lg text-steel">{m.privateLabel.text2}</p>
          <Link
            href={`${href(locale, "contact")}?konu=${encodeURIComponent(title)}`}
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-orange px-6 font-bold text-ink hover:bg-orange-hover"
          >
            {m.privateLabel.cta} <IconArrow className="h-5 w-5 rtl:rotate-180" />
          </Link>

          <h2 className="font-display bar-accent mt-14 mb-4 text-xl">{m.privateLabel.groupsTitle}</h2>
          <ul className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <li key={c.slug} className="rounded-full border border-line px-4 py-2 text-sm font-semibold">
                {pick(c.ad, locale)}
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink">
            <div className="product-stage absolute inset-x-6 bottom-6 top-[40%] rounded-xl" />
            <Image src="/images/brand/fason-bos-ambalaj.webp" alt={title} fill sizes="(min-width:1024px) 480px, 100vw" className="object-contain p-10 pt-24" />
            <Image src="/images/brand/logo-koyu-zemin.png" alt="" width={2538} height={513} className="absolute start-8 top-8 h-8 w-auto" />
          </div>
          {others.map((l) => (
            <div key={l} lang={l} dir={LOCALE_META[l].dir} className="rounded-xl border border-line p-4">
              <p className="font-bold">{s.fasonBaslik[l]}</p>
              <p className="mt-1 text-sm text-steel">{s.fasonMetin[l]}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
