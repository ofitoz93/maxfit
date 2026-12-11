import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale, pick } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { getSettings } from "@/lib/data";
import { jsonLd, pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  const s = await getSettings();
  return pageMeta({ locale, key: "faq", title: m.faq.title, description: s.sss.slice(0, 3).map((q) => pick(q.soru, locale)).join(" ") || m.faq.title });
}

export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = getMessages(locale);
  const s = await getSettings();
  const items = s.sss.map((q) => ({ id: q.id, q: pick(q.soru, locale), a: pick(q.cevap, locale) })).filter((x) => x.q && x.a);
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
  };
  return (
    <>
      <PageHero title={m.faq.title} crumbs={[{ label: m.nav.home, to: href(locale, "home") }, { label: m.faq.title }]} />
      <div className="mx-auto max-w-3xl px-4 py-12 lg:px-6">
        <div className="divide-y divide-line rounded-xl border border-line">
          {items.map((x) => (
            <details key={x.id} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold">
                {x.q}
                <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded bg-paper text-orange-text transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 leading-relaxed whitespace-pre-line text-steel">{x.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-steel">
          <Link href={href(locale, "contact")} className="font-semibold text-orange-text underline">
            {m.nav.contact} →
          </Link>
        </p>
      </div>
      {items.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />}
    </>
  );
}
