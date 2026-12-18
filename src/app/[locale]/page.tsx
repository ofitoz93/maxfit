import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale, pick, type Locale } from "@/i18n/config";
import { fmt, getMessages } from "@/i18n";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import { abs, jsonLd, pageMeta } from "@/lib/seo";
import { toCard } from "@/lib/view";
import { telHref } from "@/lib/contact";
import { mainImage } from "@/lib/localized";
import { ProductCard } from "@/components/product/ProductCard";
import { IconArrow, IconDownload } from "@/components/Icons";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({ locale, key: "home", title: `MAX-FİT — ${m.home.heroKicker}`, description: m.meta.description });
}

// Öne çıkan ürünler (katalogdaki çeşitliliği gösterecek şekilde seçildi; panelden "sira" ile değişir)
const FEATURED = [
  "fren-balata-ve-parca-temizleme-spreyi",
  "cok-amacli-bakim-spreyi",
  "lastik-temizleyici-ve-parlatici-sprey",
  "enjektor-temizleyici-dizel-yakit-katkisi",
  "akrilik-sprey-boya",
  "sivi-gres-sprey",
  "poliuretan-kopuk",
  "extra-kalin-tank-bezi-50x70-cm",
];

export default async function Home({ params }: Props) {
  const { locale: l } = await params;
  if (!isLocale(l)) notFound();
  const locale: Locale = l;
  const m = getMessages(locale);
  const [products, cats, settings] = await Promise.all([getProducts(), getCategories(), getSettings()]);
  const featured = FEATURED.map((s) => products.find((p) => p.slug === s)).filter(Boolean).map((p) => toCard(p!, locale, cats));
  const heroImgs = ["fren-balata-ve-parca-temizleme-spreyi", "akrilik-sprey-boya", "radyator-sizinti-onleyici", "lastik-tamir-kiti", "poliuretan-kopuk"]
    .map((s) => products.find((p) => p.slug === s))
    .filter((p) => p?.gorsel.ana);

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.unvan || "MAX-FİT",
    brand: { "@type": "Brand", name: "MAX-FİT" },
    url: abs(href(locale, "home")),
    logo: abs("/images/brand/logo-baslik.png"),
    telephone: settings.telefon,
    email: settings.eposta || undefined,
    address: { "@type": "PostalAddress", streetAddress: settings.adres, addressLocality: "Tuzla", addressRegion: "İstanbul", addressCountry: "TR" },
    sameAs: Object.values(settings.sosyal).filter(Boolean),
  };

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_80%_at_80%_40%,rgba(242,121,22,0.22),transparent_60%)]" />
        <div aria-hidden className="absolute -end-24 top-0 h-full w-[55%] skew-x-[-14deg] bg-ink-2/80 max-lg:hidden" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 lg:grid-cols-[1.05fr_1fr] lg:px-6 lg:py-20">
          <div>
            <p className="kicker mb-4 text-orange">{m.home.heroKicker}</p>
            <h1 className="font-display text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">{m.home.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">{fmt(m.home.heroText, { n: products.length })}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={href(locale, "products")} className="inline-flex h-12 items-center gap-2 rounded-lg bg-orange px-6 font-bold text-ink hover:bg-orange-hover">
                {m.home.heroCta} <IconArrow className="h-5 w-5 rtl:rotate-180" />
              </Link>
              <Link href={href(locale, "quote")} className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/25 px-6 font-bold hover:border-orange hover:text-orange">
                {m.home.heroCta2}
              </Link>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <dt className="text-xs text-white/60">{m.nav.products}</dt>
                <dd className="font-display text-3xl text-orange">{products.length}</dd>
              </div>
              <div>
                <dt className="text-xs text-white/60">{m.footer.categories}</dt>
                <dd className="font-display text-3xl text-orange">{cats.length}</dd>
              </div>
              <div>
                <dt className="text-xs text-white/60">{m.nav.language}</dt>
                <dd className="font-display text-3xl text-orange">4</dd>
              </div>
            </dl>
          </div>
          <div className="relative h-[300px] sm:h-[380px] lg:h-[460px]" aria-hidden>
            {heroImgs.map((p, i) => {
              const pos = [
                "start-[2%] bottom-0 h-[72%] -rotate-6",
                "start-[20%] bottom-0 h-[86%] -rotate-2",
                "start-[40%] bottom-0 h-[100%] z-10",
                "start-[60%] bottom-0 h-[84%] rotate-3",
                "start-[76%] bottom-0 h-[66%] rotate-6",
              ][i];
              return (
                <div key={p!.id} className={`absolute aspect-[1/2] ${pos}`}>
                  <Image src={mainImage(p!, locale)!} alt="" fill sizes="240px" preload={i === 2} className="object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.55)]" />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* KATEGORİLER */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display bar-accent text-3xl">{m.home.categoriesTitle}</h2>
            <p className="mt-2 text-steel">{m.home.categoriesText}</p>
          </div>
          <Link href={href(locale, "products")} className="font-semibold text-orange-text hover:underline">
            {m.common.allProducts} →
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {cats.map((c) => {
            const items = products.filter((p) => p.kategori === c.slug);
            const img = items.find((p) => p.gorsel.ana)?.gorsel.ana;
            return (
              <li key={c.slug}>
                <Link
                  href={href(locale, "products", c.slug)}
                  className="group relative flex h-48 overflow-hidden rounded-xl bg-ink p-4 text-white transition hover:ring-2 hover:ring-orange sm:h-56 sm:p-5"
                >
                  <div aria-hidden className="product-stage-dark absolute inset-0" />
                  {img && (
                    <div className="absolute -end-2 bottom-0 top-6 w-[48%] transition duration-300 group-hover:scale-105">
                      <Image src={img} alt="" fill sizes="200px" className="object-contain object-bottom" />
                    </div>
                  )}
                  <div className="relative mt-auto max-w-[60%]">
                    <p className="kicker mb-1 text-[0.6rem] text-orange">{fmt(m.common.productsInCategory, { n: items.length })}</p>
                    <h3 className="font-display text-xl leading-tight sm:text-2xl">{pick(c.ad, locale)}</h3>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ÖNE ÇIKANLAR */}
      <section className="bg-paper py-16">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <h2 className="font-display bar-accent mb-8 text-3xl">{m.home.featuredTitle}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
            {featured.map((p) => (
              <li key={p.id}>
                <ProductCard p={p} locale={locale} cta={m.common.viewProduct} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* TEKLİF ADIMLARI */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6">
        <h2 className="font-display bar-accent mb-8 text-3xl">{m.home.howTitle}</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {[m.home.how1, m.home.how2, m.home.how3].map((t, i) => (
            <li key={i} className="flex gap-4 rounded-xl border border-line p-5">
              <span className="font-display grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-orange text-xl text-ink">{i + 1}</span>
              <p className="pt-1.5 leading-relaxed">{t}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* FASON + BAYİLİK */}
      <section className="mx-auto grid max-w-7xl gap-4 px-4 lg:grid-cols-2 lg:px-6">
        <div className="relative overflow-hidden rounded-2xl bg-ink p-8 text-white sm:p-10">
          <div aria-hidden className="absolute -end-10 -bottom-10 h-64 w-64 opacity-40">
            <Image src="/images/brand/fason-bos-ambalaj.webp" alt="" fill sizes="256px" className="object-contain" />
          </div>
          <p className="kicker mb-2 text-orange">Private Label</p>
          <h2 className="font-display text-3xl">{m.home.plTitle}</h2>
          <p className="mt-3 max-w-md text-white/75">{m.home.plText}</p>
          <Link href={href(locale, "privateLabel")} className="relative mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-orange px-5 font-bold text-ink hover:bg-orange-hover">
            {m.home.plCta} <IconArrow className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
        <div className="rounded-2xl bg-orange p-8 text-ink sm:p-10">
          <p className="kicker mb-2">{m.nav.dealer}</p>
          <h2 className="font-display text-3xl">{m.home.dealerTitle}</h2>
          <p className="mt-3 max-w-md text-ink/80">{m.home.dealerText}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={href(locale, "dealer")} className="inline-flex h-11 items-center gap-2 rounded-lg bg-ink px-5 font-bold text-white hover:bg-ink-3">
              {m.home.dealerCta} <IconArrow className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link href={href(locale, "portal")} className="inline-flex h-11 items-center rounded-lg border-2 border-ink px-5 font-bold hover:bg-ink hover:text-white">
              {m.nav.portal}
            </Link>
          </div>
        </div>
      </section>

      {/* KATALOG */}
      <section className="mx-auto mt-4 max-w-7xl px-4 lg:px-6">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl">{m.home.catalogueTitle}</h2>
            <p className="mt-1 text-steel">{m.home.catalogueText}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={settings.katalogPdf} download className="inline-flex h-11 items-center gap-2 rounded-lg bg-ink px-5 font-bold text-white hover:bg-ink-3">
              <IconDownload className="h-5 w-5" /> {m.common.downloadCatalogue}
            </a>
            <a href={telHref(settings.telefon)} className="inline-flex h-11 items-center rounded-lg border border-line px-5 font-semibold hover:border-ink" dir="ltr">
              {settings.telefon}
            </a>
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(orgLd)} />
    </>
  );
}
