import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale, pick } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  const s = await getSettings();
  return pageMeta({ locale, key: "about", title: m.about.title, description: pick(s.hakkimizda, locale) || m.meta.description });
}

/** Katalogdaki Hakkımızda metni paragraflara ayrılır (her 2 cümlede bir). */
function paragraphs(text: string) {
  const parts = text.split(/\n{2,}/).filter(Boolean);
  if (parts.length > 1) return parts;
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  const out: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) out.push(sentences.slice(i, i + 2).join(" ").trim());
  return out;
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = getMessages(locale);
  const [s, cats, products] = await Promise.all([getSettings(), getCategories(), getProducts()]);
  const text = pick(s.hakkimizda, locale);
  const shelf = ["oto-yikama-sampuani", "lastik-parlatici", "cok-amacli-bakim-spreyi", "motor-ici-temizleme", "silikon-sprey", "vernik-sprey"]
    .map((sl) => products.find((p) => p.slug === sl))
    .filter((p) => p?.gorsel.ana);
  return (
    <>
      <PageHero kicker="About Us" title={m.about.title} crumbs={[{ label: m.nav.home, to: href(locale, "home") }, { label: m.about.title }]} />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 lg:grid-cols-[1.2fr_1fr] lg:px-6">
        <div className="space-y-5 text-lg leading-relaxed text-ink/90">
          {paragraphs(text).map((p, i) => (
            <p key={i} className={i === 0 ? "font-display text-2xl leading-snug not-italic text-ink" : ""}>
              {p}
            </p>
          ))}
        </div>
        <div>
          <div className="product-stage relative flex h-80 items-end justify-center gap-1 overflow-hidden rounded-2xl px-4" aria-hidden>
            {shelf.map((p, i) => (
              <div key={p!.id} className="relative h-[85%] w-1/6" style={{ height: `${70 + ((i * 7) % 20)}%` }}>
                <Image src={p!.gorsel.ana!} alt="" fill sizes="120px" className="object-contain object-bottom" />
              </div>
            ))}
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-2">
            {cats.map((c) => (
              <li key={c.slug}>
                <Link href={href(locale, "products", c.slug)} className="block rounded-lg border border-line px-4 py-3 font-semibold hover:border-orange">
                  {pick(c.ad, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
