import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { href, isLocale, pick, type Locale } from "@/i18n/config";
import { fmt, getMessages } from "@/i18n";
import { getCategories, getProduct, getProducts } from "@/lib/data";
import { abs, jsonLd, pageMeta } from "@/lib/seo";
import { toCard } from "@/lib/view";
import { trTitle } from "@/lib/text";
import { PageHero } from "@/components/PageHero";
import { Gallery } from "@/components/product/Gallery";
import { AddToQuote } from "@/components/product/AddToQuote";
import { mainImage } from "@/lib/localized";
import { ProductCard } from "@/components/product/ProductCard";
import { IconFile } from "@/components/Icons";

type Props = { params: Promise<{ locale: string; slug: string }> };

// Panelden sonradan eklenen ürün/kategoriler de ilk ziyarette üretilir
export const dynamicParams = true;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const p = await getProduct(slug);
  if (!p) return {};
  const cats = await getCategories();
  const cat = cats.find((c) => c.slug === p.kategori);
  const sizes = [...new Set(p.varyantlar.map((v) => v.olcu))].join(", ");
  const name = pick(p.ad, locale);
  return pageMeta({
    locale,
    key: "product",
    rest: [slug],
    title: `${name}${sizes ? ` – ${sizes}` : ""}`,
    description: `${cat ? pick(cat.ad, locale) + " · " : ""}${pick(p.aciklama, locale)}`,
    image: mainImage(p, locale),
  });
}

export default async function ProductPage({ params }: Props) {
  const { locale: l, slug } = await params;
  if (!isLocale(l)) notFound();
  const locale: Locale = l;
  const m = getMessages(locale);
  const [p, cats, all] = await Promise.all([getProduct(slug), getCategories(), getProducts()]);
  if (!p) notFound();
  const cat = cats.find((c) => c.slug === p.kategori);
  const name = pick(p.ad, locale);
  const desc = pick(p.aciklama, locale);
  const isDraft = (locale === "ar" || locale === "ru") && p.ceviri[locale] !== "onayli";
  const unit = (u: keyof typeof m.common.unit) => m.common.unit[u];
  const packLabel = (n: number | null, u: "adet" | "paket" | "set") => (n == null ? "—" : `${n} ${unit(u)}`);
  const images = [
    ...(mainImage(p, locale) ? [{ src: mainImage(p, locale)!, alt: name }] : []),
    ...p.gorsel.galeri.map((g) => ({ src: g.src, alt: g.alt ? `${name} – ${g.alt}` : name })),
  ];
  const related = all.filter((x) => x.kategori === p.kategori && x.id !== p.id).slice(0, 4);
  const colorGroups = [...new Set(p.renkler.map((c) => c.grup))];

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: desc,
    image: images.map((i) => abs(i.src)),
    brand: { "@type": "Brand", name: "MAX-FİT" },
    category: cat ? pick(cat.ad, locale) : undefined,
    url: abs(href(locale, "product", p.slug)),
    sku: p.varyantlar.find((v) => v.urunKodu)?.urunKodu ?? undefined,
    gtin13: p.varyantlar.find((v) => v.barkod && /^\d{13}$/.test(v.barkod))?.barkod ?? undefined,
    alternateName: p.digerAdlar.length ? p.digerAdlar : undefined,
    inLanguage: locale,
    hasVariant:
      p.varyantlar.length > 1
        ? p.varyantlar.map((v) => ({ "@type": "Product", name: `${trTitle(v.ad)} ${v.olcu}`, size: v.olcu, sku: v.urunKodu ?? undefined }))
        : undefined,
  };

  return (
    <>
      <PageHero
        kicker={cat ? pick(cat.ad, locale) : undefined}
        title={name}
        crumbs={[
          { label: m.nav.home, to: href(locale, "home") },
          { label: m.nav.products, to: href(locale, "products") },
          ...(cat ? [{ label: pick(cat.ad, locale), to: href(locale, "products", cat.slug) }] : []),
          { label: name },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <Gallery images={images} name={name} />

          <div className="min-w-0">
            {locale !== "tr" && p.ad.tr !== name && (
              <p className="mb-1 text-sm font-semibold text-steel" lang="tr">
                {p.ad.tr}
              </p>
            )}
            {p.digerAdlar.map((n) => (
              <p key={n} className="mb-2 text-sm text-steel">
                {fmt(m.common.alsoKnownAs, { name: n })}
              </p>
            ))}
            {isDraft && (
              <p className="mb-4 rounded-md border border-orange/40 bg-orange/10 px-3 py-2 text-xs text-ink">{m.common.draftTranslation}</p>
            )}
            <p className="text-[1.05rem] leading-relaxed text-ink/90">{desc}</p>

            <div className="mt-7">
              <AddToQuote
                productId={p.id}
                slug={p.slug}
                name={name}
                image={mainImage(p, locale)}
                variants={p.varyantlar.map((v) => ({
                  id: v.id,
                  name: trTitle(v.ad),
                  size: [v.olcu, v.ozellik].filter(Boolean).join(" – "),
                  pack: packLabel(v.koliAdet, v.koliBirim),
                }))}
              />
            </div>

            {/* Katalog tablosu */}
            <div className="mt-8 overflow-hidden rounded-xl border border-line">
              <table className="w-full text-sm">
                <caption className="sr-only">{name}</caption>
                <thead className="bg-ink text-start text-[0.7rem] uppercase tracking-wider text-white">
                  <tr>
                    <th scope="col" className="px-3 py-3 text-start font-semibold">
                      {m.common.volume}
                    </th>
                    <th scope="col" className="px-3 py-3 text-start font-semibold">
                      {m.common.productName}
                    </th>
                    <th scope="col" className="px-3 py-3 text-end font-semibold">
                      {m.common.box}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {p.varyantlar.map((v) => (
                    <tr key={v.id} className="border-t border-line even:bg-paper">
                      <td className="px-3 py-3 font-bold whitespace-nowrap" dir="ltr">
                        {v.olcu}
                        {v.ozellik && <span className="block text-xs font-normal text-steel">{v.ozellik}</span>}
                      </td>
                      <td className="px-3 py-3">{v.ad}</td>
                      <td className="px-3 py-3 text-end font-semibold whitespace-nowrap">{packLabel(v.koliAdet, v.koliBirim)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {colorGroups.length > 0 && (
              <section className="mt-8">
                <h2 className="font-display mb-3 text-lg">{m.common.colours}</h2>
                {colorGroups.map((g) => (
                  <div key={g} className="mb-4">
                    {colorGroups.length > 1 && <h3 className="mb-2 text-xs font-semibold text-steel">{g}</h3>}
                    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {p.renkler
                        .filter((c) => c.grup === g)
                        .map((c, i) => (
                          <li key={i} className="text-[0.7rem] leading-tight">
                            <span
                              className="mb-1 block h-8 rounded border border-black/10"
                              style={{
                                background: c.renk ?? "linear-gradient(135deg,#d9dcdd 0%,#ffffff 45%,#9ea3a6 100%)",
                              }}
                              aria-hidden
                            />
                            {c.kod && <span className="block font-bold">RAL {c.kod}</span>}
                            <span className="text-steel">{c.ad}</span>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </section>
            )}

            <section className="mt-8">
              <h2 className="font-display mb-3 text-lg">{m.common.documents}</h2>
              {p.belgeler.sds || p.belgeler.tds ? (
                <ul className="space-y-2">
                  {(
                    [
                      ["sds", m.common.sds],
                      ["tds", m.common.tds],
                    ] as const
                  ).map(([k, label]) =>
                    p.belgeler[k] ? (
                      <li key={k}>
                        <a
                          href={p.belgeler[k]!}
                          target="_blank"
                          rel="noopener"
                          className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-semibold hover:border-orange"
                        >
                          <IconFile className="h-4 w-4 text-orange" /> {label} (PDF)
                        </a>
                      </li>
                    ) : null,
                  )}
                </ul>
              ) : (
                <p className="text-sm text-steel">
                  {m.common.documentsMissing}{" "}
                  <Link href={`${href(locale, "contact")}?konu=${encodeURIComponent(`SDS/TDS: ${name}`)}`} className="font-semibold text-orange-text underline">
                    {m.common.requestDocuments}
                  </Link>
                </p>
              )}
            </section>

            {p.katalogSayfasi && (
              <p className="mt-6 text-xs text-mist">
                <Link href={href(locale, "catalogue")} className="hover:underline">
                  {fmt(m.common.catalogPage, { n: p.katalogSayfasi })}
                </Link>
              </p>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display bar-accent mb-6 text-2xl">{m.common.relatedProducts}</h2>
            <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
              {related.map((r) => (
                <li key={r.id}>
                  <ProductCard p={toCard(r, locale, cats)} locale={locale} cta={m.common.viewProduct} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </>
  );
}

